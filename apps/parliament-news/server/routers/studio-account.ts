import { z } from "zod";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import { router, editorialProcedure, ctxActor } from "@/lib/trpc";
import { logActivity } from "@/lib/activity";
import { passwordProblem } from "@/lib/admin-password.mjs";
import { check, fail, clear, LIMITS } from "@/lib/rate-limit";
import { safeImageSrc } from "@/lib/images";

/**
 * ӨӨРИЙН БҮРТГЭЛ — редакцын гишүүн өөрийгөө л өөрчилнө.
 *
 * Яагаад тусдаа router вэ: `studio-admin` нь «бусдад юу хийх вэ» гэсэн
 * эрхийн тухай. Энэ нь ҮҮРГЭЭС ҮЛ ХАМААРАН аливаа гишүүнд нээлттэй —
 * хоёрыг нэг дор тавибал «супер админ шаардана» гэсэн шалгуур
 * санамсаргүй энд ч тавигдах эсвэл тэндээс ч алга болох эрсдэлтэй.
 */

/**
 * ХУУЧИН нууц үгийг заавал шаардана.
 *
 * Зөвхөн сешн хангалттай гэвэл: орхисон компьютер, хулгайлсан cookie
 * нэг дарахад бүртгэлийг БҮРМӨСӨН эзэмшүүлнэ — халдагч нууц үгийг
 * сольчихвол эзэн нь буцаж орж чадахгүй. Хуучин нууц үг нь тэр
 * хөрвүүлэлтийг зогсооно.
 */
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

export const studioAccountRouter = router({
  password: editorialProcedure
    .input(
      z.object({
        current: z.string().min(1, "Хуучин нууц үгээ бичнэ үү"),
        next: z.string().min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = ctxActor(ctx);

      const problem = passwordProblem(input.next);
      if (problem) throw new TRPCError({ code: "BAD_REQUEST", message: problem });

      if (input.next === input.current) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Шинэ нууц үг хуучнаасаа ӨӨР байх ёстой.",
        });
      }

      /*
       * Хурдны хязгаар — нэвтрэлттэй ИЖИЛ журам. Энэ зам нь нууц үг
       * таах өөр нэг хаалга: сешнтэй хүн хуучин нууц үгийг эндээс
       * хязгааргүй таах боломжтой байх ёсгүй.
       */
      const key = `pw:${actor.userId}`;
      const rule = LIMITS.signinEmail;
      const gate = await check(key, rule);
      if (!gate.ok) {
        const minutes = Math.max(1, Math.ceil(gate.retryAfter / 60));
        throw new TRPCError({
          code: "TOO_MANY_REQUESTS",
          message: `Хэт олон буруу оролдлого. ${minutes} минутын дараа дахин оролдоно уу.`,
        });
      }

      const user = await ctx.db.user.findFirst({
        where: { id: actor.userId },
        select: { id: true, password: true },
      });

      const ok = user?.password ? await bcrypt.compare(input.current, user.password) : false;
      if (!ok) {
        await fail(key, rule);
        throw new TRPCError({ code: "BAD_REQUEST", message: "Хуучин нууц үг буруу байна." });
      }

      await ctx.db.user.update({
        where: { id: actor.userId },
        data: { password: await bcrypt.hash(input.next, 10) },
      });
      await clear([key]);

      /** Бүртгэлд нууц үг ОРОХГҮЙ — зөвхөн солигдсон гэдэг баримт. */
      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "self-password",
        note: "өөрийн нууц үгээ сольсон",
      });

      return { ok: true as const };
    }),

  /**
   * ӨӨРИЙН зураг. Үүргээс үл хамааран бүх гишүүнд нээлттэй — сэтгүүлч
   * өөрийн зургаа тавихын тулд админ хүлээх шалтгаан байхгүй.
   */
  avatar: editorialProcedure
    .input(z.object({ url: z.string().nullable() }))
    .mutation(async ({ ctx, input }) => {
      const actor = ctxActor(ctx);
      const image = avatarOrThrow(input.url);

      await ctx.db.user.update({ where: { id: actor.userId }, data: { image } });

      await logActivity(ctx.db, {
        tenantId: ctx.tenantId,
        postId: null,
        userId: actor.userId,
        action: "self-avatar",
        note: image ? "зургаа тавьсан" : "зургаа хассан",
      });

      return { ok: true as const };
    }),
});
