import { z } from "zod";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { router, editorialProcedure, ctxActor } from "@/lib/trpc";
import { canEditSettings, ROLE_LABELS } from "@/lib/permissions";
import { logActivity } from "@/lib/activity";
import { generatePassword, passwordProblem } from "@/lib/admin-password.mjs";
import { adminEmailProblem } from "@/lib/db-guard.mjs";
import { tenantData } from "@/lib/tenant-db";
import { safeImageSrc } from "@/lib/images";
import { SCHEMAS, SETTING_KEYS, putSetting, type SettingKey } from "@/lib/settings";
import { SEATS, SESSION_STATUSES, safeLink } from "@/lib/live-input";
import { ubToday } from "@/lib/format";

/**
 * Удирдлагын мутацууд — тохиргоо, сэтгэгдэл, медиа сан, баг.
 *
 * Бүгд `canEditSettings` эсвэл супер админ шаардана. UI-д хэсгийг нуух нь
 * хамгаалалт биш: эдгээрийг `fetch`-ээр гараар дуудаж болно.
 */

const BANNER_BLOB = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i;
const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function requireSettings(ctx: Parameters<typeof ctxActor>[0]) {
  const actor = ctxActor(ctx);
  if (!canEditSettings(actor)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Тохиргоо засах эрх алга" });
  }
  return actor;
}

function requireSuper(ctx: Parameters<typeof ctxActor>[0]) {
  const actor = ctxActor(ctx);
  if (actor.role !== "SUPER") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Зөвхөн супер админы эрх" });
  }
  return actor;
}

const rowId = z.string().min(1);

/**
 * Мэдээллийн талбаруудын хэлбэр.
 *
 * Уртууд нь схемийн `@db.VarChar`-тай ЯГ таарна: сервер нь багтахгүй
 * текстийг эелдэг алдаагаар татгалзах ёстой, өгөгдлийн сан түүхий
 * алдаагаар унах ёсгүй.
 *
 * Хоосон мөр нь «ХАС» гэсэн утгатай (`null`), `undefined` нь «бүү
 * хөндө». Иймд нэг талбар засахад бусад нь арилахгүй.
 */
const profileInput = z.object({
  title: z.string().max(80).optional(),
  bio: z.string().max(400).optional(),
  phone: z.string().max(40).optional(),
});

/** Хоосон мөрийг `null` болгоно; өгөөгүйг огт оруулахгүй. */
function profileData(input: { title?: string; bio?: string; phone?: string }) {
  const out: { title?: string | null; bio?: string | null; phone?: string | null } = {};
  if (input.title !== undefined) out.title = input.title.trim() || null;
  if (input.bio !== undefined) out.bio = input.bio.trim() || null;
  if (input.phone !== undefined) out.phone = input.phone.trim() || null;
  return out;
}


/**
 * Зургийн хаяг нь МАНАЙ blob байх ёстой.
 *
 * Дурын хаяг зөвшөөрвөл студийн хэрэглэгч бүр гадны сервер рүү заасан
 * зураг тавьж чадна: тэр сервер нь зургийг үзсэн хүн бүрийн IP-г
 * цуглуулах, хожим зургийг нь солих боломжтой болно. `safeImageSrc` нь
 * `lib/image-hosts.js`-ийн нэг эх сурвалжаас шалгана — `next.config.js`
 * мөн тэндээс уншдаг тул хоёр жагсаалт зөрөх боломжгүй.
 */
function avatarOrThrow(url: string | null): string | null {
  if (url === null) return null;
  const safe = safeImageSrc(url);
  if (!safe) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Зургийн хаяг зөвшөөрөгдөөгүй — студиэс байршуулсан зураг л болно.",
    });
  }
  return safe;
}


export const studioAdminRouter = router({
  /* ─────────────── Нэгдсэн хуралдаан, ШУУД, яаралтай ─────────────── */
  live: editorialProcedure
    .input(
      z.object({
        attendance: z.number().int().min(0).max(SEATS),
        sessionStatus: z.string().refine((v) => SESSION_STATUSES.includes(v), "Ийм төлөв алга"),
        tickerOn: z.boolean(),
        liveOn: z.boolean(),
        liveTitle: z.string().trim().max(80).optional(),
        liveUrl: z.string().trim().max(500).optional(),
        breakingOn: z.boolean(),
        breakingText: z.string().trim().max(140).optional(),
        breakingPostId: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = requireSettings(ctx);

      /** Уншигчийн хөтөчид шинэ цонхоор нээгдэнэ — `javascript:` болохгүй */
      if (input.liveOn) {
        if (!safeLink(input.liveUrl)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Дамжуулалтын холбоос http эсвэл https байх ёстой",
          });
        }
      }
      if (input.breakingOn && !input.breakingText?.trim()) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Яаралтай мэдээний текст хэрэгтэй" });
      }

      /** Яаралтай мэдээ НИЙТЛЭГДСЭН мэдээ рүү л заана — эс бөгөөс 404 */
      if (input.breakingPostId) {
        const hit = await ctx.db.newsPost.findFirst({
          where: { id: input.breakingPostId, status: "PUBLISHED" },
          select: { id: true },
        });
        if (!hit) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Зөвхөн нийтлэгдсэн мэдээ рүү заана",
          });
        }
      }

      const data = {
        attendance: input.attendance,
        sessionStatus: input.sessionStatus,
        tickerOn: input.tickerOn,
        liveOn: input.liveOn,
        liveTitle: input.liveTitle || null,
        liveUrl: input.liveOn ? (input.liveUrl ?? null) : null,
        breakingOn: input.breakingOn,
        breakingText: input.breakingText || null,
        breakingPostId: input.breakingPostId || null,
        updatedById: actor.userId,
      };

      const current = await ctx.db.liveState.findFirst({ select: { id: true } });
      if (current) await ctx.db.liveState.updateMany({ where: { id: current.id }, data });
      else await ctx.db.liveState.create({ data: tenantData(data) });

      /*
       * ӨНӨӨДРИЙН МӨРИЙГ ТҮҮХЭД.
       *
       * `LiveState` нь нэг мөр — маргааш дарагдана. Редакцад НЭМЭЛТ ажил
       * өгөхгүйгээр түүхийг хуримтлуулах цорын ганц зам нь энэ: ирцийг
       * шинэчлэх бүрт өнөөдрийн мөр бичигдэнэ. Нэг өдөрт хэдэн ч удаа
       * шинэчилж болно — сүүлийн утга нь үлдэнэ.
       *
       * `upsert` БИШ: `forTenant` нь түүнийг хаадаг (tenant шүүлт
       * нэмэх боломжгүй). findFirst + updateMany/create нь тэр хаалтыг
       * хүндэтгэнэ.
       */
      const today = ubToday();
      const dayData = {
        attendance: input.attendance,
        seats: SEATS,
        status: input.sessionStatus,
        updatedById: actor.userId,
      };
      const day = await ctx.db.sessionDay.findFirst({
        where: { date: today },
        select: { id: true },
      });
      if (day) await ctx.db.sessionDay.updateMany({ where: { id: day.id }, data: dayData });
      else await ctx.db.sessionDay.create({ data: tenantData({ ...dayData, date: today }) });

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "live",
      });
      revalidatePath("/");
      revalidatePath("/irts");
      return { ok: true as const };
    }),

  /* ─────────────── Ирцийн түүх ─────────────── */

  /**
   * ӨНГӨРСӨН ӨДРИЙГ ЗАСАХ, НӨХӨЖ БИЧИХ.
   *
   * Өдөр тутмын мөр нь `live` замаар өөрөө бичигддэг. Энэ нь тэрний
   * ЗАСВАР: редакц өмнөх өдрийг мартсан, эсвэл буруу тоо оруулсан бол
   * инфографик нь хэзээ ч зөв болохгүй байв. Түүх нь нийтлэгдэх
   * өгөгдөл тул засах зам байх ёстой.
   *
   * Ирц 0 нь «хуралдаан болоогүй» — устгахаас ялгаатай: устгасан өдөр
   * бүртгэлд ОГТ байхгүй, тэг өдөр нь «бүртгэсэн, хуралдаагүй».
   */
  sessionDay: editorialProcedure
    .input(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Огноо нь ЖЖЖЖ-СС-ӨӨ"),
        attendance: z.number().int().min(0).max(SEATS),
        status: z.string().refine((v) => SESSION_STATUSES.includes(v), "Ийм төлөв алга"),
        note: z.string().trim().max(200).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = requireSettings(ctx);
      const date = new Date(`${input.date}T00:00:00.000Z`);

      if (Number.isNaN(date.getTime())) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Огноо буруу" });
      }
      /** Ирээдүйн ирц гэж байхгүй — бичвэл инфографик худлаа ярина. */
      if (date.getTime() > Date.now() + 86_400_000) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Ирээдүйн өдөр бүртгэхгүй" });
      }

      const data = {
        attendance: input.attendance,
        seats: SEATS,
        status: input.status,
        note: input.note || null,
        updatedById: actor.userId,
      };

      const hit = await ctx.db.sessionDay.findFirst({ where: { date }, select: { id: true } });
      if (hit) await ctx.db.sessionDay.updateMany({ where: { id: hit.id }, data });
      else await ctx.db.sessionDay.create({ data: tenantData({ ...data, date }) });

      revalidatePath("/irts");
      return { ok: true as const };
    }),

  sessionDayRemove: editorialProcedure
    .input(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }))
    .mutation(async ({ ctx, input }) => {
      requireSettings(ctx);
      await ctx.db.sessionDay.deleteMany({
        where: { date: new Date(`${input.date}T00:00:00.000Z`) },
      });
      revalidatePath("/irts");
      return { ok: true as const };
    }),

  /* ─────────────── Өнөөдөр хэлэлцэх асуудал ─────────────── */
  agenda: editorialProcedure
    .input(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        rows: z
          .array(
            z.object({
              time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Цаг нь HH:MM"),
              text: z.string().trim().min(1).max(200),
            }),
          )
          .max(12),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = requireSettings(ctx);
      const day = new Date(`${input.date}T00:00:00Z`);

      /** Нэг өдрийн мөрүүд цөөн — бүхэлд нь солих нь ялгаварлахаас хялбар */
      await ctx.db.agenda.deleteMany({ where: { date: day } });
      if (input.rows.length > 0) {
        await ctx.db.agenda.createMany({
          data: input.rows.map((r, order) =>
            tenantData({ date: day, time: r.time, text: r.text, order }),
          ),
        });
      }

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "agenda",
      });
      revalidatePath("/");
      return { ok: true as const };
    }),

  /* ─────────────── Гүйдэг мөрийн зар ─────────────── */
  ticker: editorialProcedure
    .input(
      z.object({
        rows: z
          .array(
            z.object({
              text: z.string().trim().min(1).max(140),
              url: z.string().trim().max(500).optional(),
              active: z.boolean(),
            }),
          )
          .max(20),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = requireSettings(ctx);

      for (const row of input.rows) {
        if (row.url && !safeLink(row.url)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Зарын холбоос буруу байна" });
        }
      }

      await ctx.db.tickerAd.deleteMany({});
      if (input.rows.length > 0) {
        await ctx.db.tickerAd.createMany({
          data: input.rows.map((r, order) =>
            tenantData({ text: r.text, url: r.url || null, active: r.active, order }),
          ),
        });
      }

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "ticker",
      });
      revalidatePath("/");
      return { ok: true as const };
    }),

  /* ─────────────── Валютын ханш ─────────────── */
  fx: editorialProcedure
    .input(
      z.object({
        rows: z
          .array(
            z.object({
              code: z.string().regex(/^[A-Z]{3}$/, "Код нь гурван том үсэг"),
              value: z.number().positive().max(1_000_000),
              change: z.number().min(-100_000).max(100_000),
            }),
          )
          .max(6),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = requireSettings(ctx);
      await ctx.db.fxRate.deleteMany({});
      if (input.rows.length > 0) {
        await ctx.db.fxRate.createMany({
          data: input.rows.map((r, order) =>
            tenantData({ code: r.code, value: r.value, change: r.change, order }),
          ),
        });
      }
      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "fx",
      });
      revalidatePath("/");
      return { ok: true as const };
    }),

  /* ─────────────── Зарын үнийн санал ─────────────── */
  rates: editorialProcedure
    .input(
      z.object({
        rows: z
          .array(
            z.object({
              place: z.string().trim().min(1).max(80),
              size: z.string().trim().max(40).optional(),
              unit: z.string().trim().min(1).max(30),
              price: z.number().int().min(0).max(1_000_000_000),
            }),
          )
          .max(20),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = requireSettings(ctx);
      await ctx.db.adRate.deleteMany({});
      if (input.rows.length > 0) {
        await ctx.db.adRate.createMany({
          data: input.rows.map((r, order) =>
            tenantData({
              place: r.place,
              size: r.size || null,
              unit: r.unit,
              price: r.price,
              order,
            }),
          ),
        });
      }
      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "rates",
      });
      revalidatePath("/");
      return { ok: true as const };
    }),

  /* ─────────────── Сурталчилгааны баннер ─────────────── */
  /**
   * Медиа нь ЗӨВХӨН манай blob-оос. Гадны хаяг зөвшөөрвөл: (1) `next/image`
   * production-д 400 буцаана, (2) зар байршуулагч хожим файлаа сольж, бидний
   * нэрээр өөр зүйл харуулж чадна.
   */
  banners: editorialProcedure
    .input(
      z.object({
        rows: z
          .array(
            z.object({
              imageUrl: z.string().trim().regex(BANNER_BLOB, "Зөвхөн сайтдаа байршуулсан файл"),
              kind: z.enum(["image", "video"]),
              linkUrl: z.string().trim().max(400).optional(),
              title: z.string().trim().max(80).optional(),
              placement: z.enum(["home", "article", "side", "both", "all"]),
              startsOn: z.string().regex(DAY_ONLY).optional(),
              endsOn: z.string().regex(DAY_ONLY).optional(),
              paid: z.boolean().default(true),
              amount: z.number().int().min(0).max(1_000_000_000).default(0),
            }),
          )
          .max(20),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = requireSettings(ctx);

      for (const r of input.rows) {
        if (r.linkUrl && !safeLink(r.linkUrl)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Холбоос нь http эсвэл https байх ёстой" });
        }
        /** Эхлэхээс өмнө дуусах зар бол хэзээ ч гарахгүй — чимээгүй алдаа. */
        if (r.startsOn && r.endsOn && r.startsOn > r.endsOn) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Дуусах огноо нь эхлэхээс өмнө байна" });
        }
      }

      await ctx.db.banner.deleteMany({});
      if (input.rows.length > 0) {
        await ctx.db.banner.createMany({
          data: input.rows.map((r, order) =>
            tenantData({
              imageUrl: r.imageUrl,
              kind: r.kind,
              linkUrl: r.linkUrl || null,
              title: r.title || null,
              placement: r.placement,
              startsOn: r.startsOn ? new Date(r.startsOn) : null,
              endsOn: r.endsOn ? new Date(r.endsOn) : null,
              paid: r.paid,
              amount: r.amount,
              order,
            }),
          ),
        });
      }

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "banners",
      });
      revalidatePath("/");
      return { ok: true as const };
    }),

  /* ─────────────── Ангилал ─────────────── */
  categories: editorialProcedure
    .input(
      z.object({
        rows: z
          .array(
            z.object({
              id: z.string().optional(),
              slug: z
                .string()
                .trim()
                .regex(/^[a-z0-9-]+$/, "Хаяг нь латин үсэг, тоо, зураас"),
              name: z.string().trim().min(1).max(40),
              inMenu: z.boolean(),
              /** Хоосон мөр эсвэл өгөөгүй нь «үндсэн ангилал». */
              parentSlug: z.string().trim().optional(),
            }),
          )
          .max(24),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = requireSettings(ctx);

      const slugs = input.rows.map((r) => r.slug);
      if (new Set(slugs).size !== slugs.length) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Ангиллын хаяг давхардаж байна" });
      }

      /*
       * ДЭД АНГИЛЛЫН ДҮРМҮҮД — бичихээс ӨМНӨ бүгдийг шалгана.
       *
       * Хагас хадгалах нь хамгийн муу: хэдэн мөр шинэчлэгдээд, дунд нь
       * унавал ангиллын мод эвдэрсэн хэвээр үлдэнэ.
       */
      const bySlug = new Map(input.rows.map((r) => [r.slug, r]));

      for (const row of input.rows) {
        const parent = row.parentSlug?.trim();
        if (!parent) continue;

        if (parent === row.slug) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `«${row.name}» өөрийгөө эцэг болгож болохгүй.`,
          });
        }

        const found = bySlug.get(parent);
        if (!found) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `«${parent}» гэсэн эцэг ангилал олдсонгүй.`,
          });
        }

        /*
         * Гүн нь НЭГ давхар. Гурван шатлалт цэс нь уншигчийг
         * төөрөгдүүлэх ба мөчлөгийн эрсдэл нээнэ.
         */
        if (found.parentSlug?.trim()) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              `«${row.name}» нь дэд ангиллын дэд ангилал болж байна. ` +
              "Зөвхөн НЭГ давхар дэд ангилал зөвшөөрнө.",
          });
        }
      }

      const existing = await ctx.db.newsCategory.findMany({ select: { id: true } });
      const keep = new Set(input.rows.map((r) => r.id).filter(Boolean) as string[]);

      /**
       * Устгасан ангилалд хамаарах мэдээ нь `onDelete: SetNull`-ээр
       * ангилалгүй болно — мэдээ нь ҮЛДЭНЭ.
       */
      const doomed = existing.filter((c) => !keep.has(c.id)).map((c) => c.id);
      if (doomed.length > 0) {
        await ctx.db.newsCategory.deleteMany({ where: { id: { in: doomed } } });
      }

      /*
       * ХОЁР ДАМЖЛАГА. Эхний дамжлагад бүх мөрийг бичнэ — шинэ эцэг
       * ангилал нь хүүхдээсээ хойно бичигдсэн ч байж болно, тэр үед
       * нэг дамжлагаар `parentId` тавих боломжгүй.
       */
      for (const [order, row] of input.rows.entries()) {
        if (row.id) {
          await ctx.db.newsCategory.updateMany({
            where: { id: row.id },
            data: { slug: row.slug, name: row.name, inMenu: row.inMenu, order },
          });
        } else {
          await ctx.db.newsCategory.create({
            data: tenantData({ slug: row.slug, name: row.name, inMenu: row.inMenu, order }),
          });
        }
      }

      const saved = await ctx.db.newsCategory.findMany({ select: { id: true, slug: true } });
      const idOf = new Map(saved.map((c) => [c.slug, c.id]));

      for (const row of input.rows) {
        const parent = row.parentSlug?.trim();
        const parentId = parent ? (idOf.get(parent) ?? null) : null;
        const id = idOf.get(row.slug);
        if (!id) continue;
        await ctx.db.newsCategory.updateMany({ where: { id }, data: { parentId } });
      }

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "categories",
      });
      revalidatePath("/");
      return { ok: true as const };
    }),

  /* ─────────────── Цаг агаар, толгой, хөл, RSS ─────────────── */
  site: editorialProcedure
    .input(z.object({ key: z.string(), value: z.unknown() }))
    .mutation(async ({ ctx, input }) => {
      const actor = requireSettings(ctx);

      if (!(SETTING_KEYS as readonly string[]).includes(input.key)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Ийм тохиргоо байхгүй" });
      }
      const key = input.key as SettingKey;

      const parsed = SCHEMAS[key].safeParse(input.value);
      if (!parsed.success) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Тохиргооны утга буруу байна" });
      }

      await putSetting(ctx.db, key, parsed.data as never);
      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "settings",
        note: key,
      });
      revalidatePath("/");
      return { ok: true as const };
    }),

  /* ─────────────── Сэтгэгдэл ─────────────── */
  commentVisibility: editorialProcedure
    .input(z.object({ id: rowId, hidden: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const actor = ctxActor(ctx);
      if (!["SUPER", "CHIEF", "REVIEWER"].includes(actor.role)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Сэтгэгдэл удирдах эрх алга" });
      }

      const updated = await ctx.db.newsComment.updateMany({
        where: { id: input.id },
        data: { hidden: input.hidden },
      });
      if (updated.count === 0) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Сэтгэгдэл олдсонгүй" });
      }

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: input.hidden ? "comment-hide" : "comment-show",
      });
      revalidatePath("/");
      return { ok: true as const };
    }),

  commentRemove: editorialProcedure.input(z.object({ id: rowId })).mutation(async ({ ctx, input }) => {
    const actor = ctxActor(ctx);
    if (!["SUPER", "CHIEF"].includes(actor.role)) {
      throw new TRPCError({ code: "FORBIDDEN", message: "Сэтгэгдэл устгах эрх алга" });
    }
    const removed = await ctx.db.newsComment.deleteMany({ where: { id: input.id } });
    if (removed.count === 0) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Сэтгэгдэл олдсонгүй" });
    }
    await logActivity(ctx.db, {
      tenantId: ctx.tenantId,
      postId: null,
      userId: actor.userId,
      action: "comment-delete",
    });
    revalidatePath("/");
    return { ok: true as const };
  }),

  /* ─────────────── Баг ба эрх ─────────────── */
  memberRole: editorialProcedure
    .input(
      z.object({
        userId: rowId,
        role: z.enum(Object.keys(ROLE_LABELS) as [string, ...string[]]),
        active: z.boolean(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = requireSuper(ctx);

      /**
       * Супер админ өөрийгөө буулгах, хаахаас сэргийлнэ: сүүлчийн супер
       * админ эрхээ алдвал тохиргоонд хүрэх хүн үлдэхгүй.
       */
      if (input.userId === actor.userId && (input.role !== "SUPER" || !input.active)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Өөрийнхөө супер админ эрхийг хасаж болохгүй",
        });
      }

      const updated = await ctx.db.tenantMember.updateMany({
        where: { userId: input.userId },
        data: { role: input.role as never, active: input.active },
      });
      if (updated.count === 0) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Гишүүн олдсонгүй" });
      }

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "member-role",
        note: `${input.userId} → ${input.role}${input.active ? "" : " (хаасан)"}`,
      });
      return { ok: true as const };
    }),

  /* ─────────────────────── Гишүүний нууц үг ба хасалт ───────────── */

  /**
   * ӨӨР хүний нууц үгийг тавина. Зөвхөн супер админ.
   *
   * Яагаад байх ёстой вэ: студид нууц үг сэргээх өөр зам БАЙХГҮЙ.
   * Урьд нь мартсан хүнийг зөвхөн терминалаас сэргээдэг байсан —
   * редакцын ахлагч шөнө дунд серверт нэвтэрч чадахгүй.
   *
   * `password` өгөөгүй бол ХҮЧТЭЙ нэгийг зохионо. Хүний сонгосон нууц
   * үг нь ихэвчлэн сул байдаг ба энэ замаар тавьсан нууц үгийг хүн
   * амаар дамжуулдаг тул богино байх шалтгаан ч байхгүй.
   *
   * ӨӨРИЙГӨӨ энэ замаар солихгүй: хуучин нууц үг шаардахгүй тул
   * хулгайлсан сешн бүртгэлийг бүрмөсөн эзэмших болно. Өөрийн нууц
   * үг нь `studioAccount.password` дээр, хуучнаа мэдэж байж солино.
   */
  memberPassword: editorialProcedure
    .input(z.object({ userId: rowId, password: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      const actor = requireSuper(ctx);

      if (input.userId === actor.userId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Өөрийнхөө нууц үгийг «Миний бүртгэл» хуудаснаас солино.",
        });
      }

      /*
       * `User` нь tenant-аар хязгаарлагддаггүй (tenantId талбаргүй) тул
       * `ctx.db.user` нь БҮХ хэрэглэгчид хүрнэ. Иймд зорилтыг ЭНЭ
       * тенантын гишүүн эсэхээр нь эхлээд шалгана — эс бөгөөс нэг
       * сайтын супер админ нөгөөгийн хэрэглэгчийн нууц үгийг тавина.
       */
      const member = await ctx.db.tenantMember.findFirst({
        where: { userId: input.userId },
        select: { userId: true },
      });
      if (!member) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Гишүүн олдсонгүй" });
      }

      const password = input.password?.trim() ? input.password : generatePassword();
      const problem = passwordProblem(password);
      if (problem) throw new TRPCError({ code: "BAD_REQUEST", message: problem });

      await ctx.db.user.update({
        where: { id: input.userId },
        data: { password: await bcrypt.hash(password, 10) },
      });

      /** Бүртгэлд нууц үг ОРОХГҮЙ — зөвхөн хэнийх нь солигдсон бэ. */
      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "member-password",
        note: `${input.userId} -ийн нууц үгийг тавьсан`,
      });

      return { password };
    }),

  /**
   * Багаас хасна — гишүүнчлэлийг устгана, ХЭРЭГЛЭГЧИЙГ БИШ.
   *
   * Мэдээний зохиогч нь `onDelete: SetNull` тул хэрэглэгчийг устгавал
   * нийтлэгдсэн мэдээнүүд зохиогчгүй болно. Нийтлэгдсэн мэдээнээс
   * нэрийг нь хожим арчих нь редакцын архивыг эвдэнэ. Иймд нэвтрэх
   * эрхийг нь бүрмөсөн хааж, бичсэн зүйл нь нэртэйгээ үлдэнэ.
   */
  memberRemove: editorialProcedure
    .input(z.object({ userId: rowId }))
    .mutation(async ({ ctx, input }) => {
      const actor = requireSuper(ctx);

      if (input.userId === actor.userId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Өөрийгөө багаас хасаж болохгүй",
        });
      }

      const member = await ctx.db.tenantMember.findFirst({
        where: { userId: input.userId },
        select: { role: true },
      });
      if (!member) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Гишүүн олдсонгүй" });
      }

      /*
       * Сүүлчийн супер админыг хасвал тохиргоо, эрхэд хүрэх хүн
       * үлдэхгүй — буцааж засах цорын ганц зам нь терминал болно.
       */
      if (member.role === "SUPER") {
        const supers = await ctx.db.tenantMember.count({
          where: { role: "SUPER", active: true },
        });
        if (supers <= 1) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Сүүлчийн супер админыг хасаж болохгүй",
          });
        }
      }

      await ctx.db.tenantMember.deleteMany({ where: { userId: input.userId } });

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "member-remove",
        note: `${input.userId} -г багаас хассан`,
      });

      return { ok: true as const };
    }),

  /**
   * АЖИЛТАН НЭМЭХ. Зөвхөн супер админ.
   *
   * Урьд нь зөвхөн терминалаар нэмдэг байв — «нууц үг сүлжээгээр
   * дамжихгүй» гэсэн зөв зорилготой, гэхдээ бодит редакцад ажилладаггүй:
   * ерөнхий эрхлэгч шөнө дунд серверт нэвтрэхгүй, шинэ сурвалжлагч бүр
   * инженерээр дамжина.
   *
   * Тэр зорилго нь ХЭВЭЭРЭЭ биелнэ: нууц үг нь СЕРВЕР дээр зохиогдож,
   * хариуд НЭГ УДАА буцна. Хөтчөөс сервер рүү нууц үг огт явахгүй тул
   * вэб формын сонгодог эрсдэл (сүлжээ, лог, түүх) үүсэхгүй.
   *
   * Байгаа хүнийг хүчээр татахгүй: өөр tenant-д бүртгэлтэй хүний нууц
   * үгийг дарж бичих нь түүнийг нөгөө системээсээ гаргана.
   */
  memberCreate: editorialProcedure
    .input(
      profileInput.extend({
        email: z.string().min(1),
        name: z.string().min(1),
        role: z.enum(Object.keys(ROLE_LABELS) as [string, ...string[]]),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = requireSuper(ctx);

      const emailProblem = adminEmailProblem(input.email);
      if (emailProblem) {
        throw new TRPCError({ code: "BAD_REQUEST", message: emailProblem });
      }
      const email = input.email.trim().toLowerCase();

      const name = input.name.trim();
      if (name.length < 2) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Нэр хэт богино байна — жагсаалтад хэн болох нь танигдах ёстой.",
        });
      }

      const existing = await ctx.db.user.findFirst({ where: { email }, select: { id: true } });

      if (existing) {
        const already = await ctx.db.tenantMember.findFirst({
          where: { userId: existing.id },
          select: { id: true },
        });
        if (already) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Энэ хаягтай хүн аль хэдийн багийн гишүүн байна.",
          });
        }

        /*
         * Бүртгэл нь өөр газар байж болно (нэг санд nuul.mn-ийн
         * хэрэглэгч ч бий). Нууц үгийг нь ХӨНДӨХГҮЙ — зөвхөн энэ
         * редакцад эрх нээнэ.
         */
        await ctx.db.tenantMember.create({
          data: tenantData({
            userId: existing.id,
            role: input.role as never,
            active: true,
            ...profileData(input),
          }),
        });

        await logActivity(ctx.db, {
          tenantId: ctx.tenantId,
          postId: null,
          userId: actor.userId,
          action: "member-add",
          note: `${email} — байгаа бүртгэлд эрх нээв (${input.role})`,
        });

        return { password: null, existed: true as const };
      }

      const password = generatePassword();
      const problem = passwordProblem(password);
      if (problem) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: problem });

      const user = await ctx.db.user.create({
        data: { email, name, password: await bcrypt.hash(password, 10) },
        select: { id: true },
      });

      await ctx.db.tenantMember.create({
        data: tenantData({
          userId: user.id,
          role: input.role as never,
          active: true,
          ...profileData(input),
        }),
      });

      /** Бүртгэлд нууц үг ОРОХГҮЙ — зөвхөн хэн нэмэгдсэн бэ. */
      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "member-add",
        note: `${email} — шинээр нэмэв (${input.role})`,
      });

      return { password, existed: false as const };
    }),

  /**
   * ӨӨР хүний зураг. Зөвхөн супер админ.
   *
   * Яагаад хэрэгтэй вэ: удирдлагын зургийг ихэвчлэн тэр хүн өөрөө биш,
   * админ тавьдаг. Өөрийн зургаа тавихыг «Миний бүртгэл» хуудас хийнэ.
   */
  memberAvatar: editorialProcedure
    .input(z.object({ userId: rowId, url: z.string().nullable() }))
    .mutation(async ({ ctx, input }) => {
      const actor = requireSuper(ctx);
      const image = avatarOrThrow(input.url);

      /** `User` нь tenant-аар хязгаарлагддаггүй тул гишүүн эсэхийг ЭНД шалгана. */
      const member = await ctx.db.tenantMember.findFirst({
        where: { userId: input.userId },
        select: { userId: true },
      });
      if (!member) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Гишүүн олдсонгүй" });
      }

      await ctx.db.user.update({ where: { id: input.userId }, data: { image } });

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "member-avatar",
        note: `${input.userId} — зураг ${image ? "тавьсан" : "хассан"}`,
      });

      return { ok: true as const };
    }),

  /**
   * ӨӨР хүний мэдээлэл. Зөвхөн супер админ.
   *
   * Шинэ ажилтны албан тушаалыг ихэвчлэн админ бичдэг; хүн нь өөрөө
   * «Миний бүртгэл»-ээс засаж болно.
   */
  memberProfile: editorialProcedure
    .input(profileInput.extend({ userId: rowId }))
    .mutation(async ({ ctx, input }) => {
      const actor = requireSuper(ctx);
      const data = profileData(input);

      const member = await ctx.db.tenantMember.findFirst({
        where: { userId: input.userId },
        select: { userId: true },
      });
      if (!member) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Гишүүн олдсонгүй" });
      }
      if (Object.keys(data).length === 0) return { ok: true as const };

      await ctx.db.tenantMember.updateMany({ where: { userId: input.userId }, data });

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "member-profile",
        note: `${input.userId} — мэдээлэл шинэчлэв`,
      });

      return { ok: true as const };
    }),
});
