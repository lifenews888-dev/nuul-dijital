import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { randomBytes } from "node:crypto";
import { prisma } from "@nuul/db-news";
import type { NewsRole } from "@nuul/db-news";
import { tenantSlug } from "@/lib/tenant";
import { forTenant } from "@/lib/tenant-db";
import type { Ctx } from "@/lib/trpc";
import { appRouter } from "./index";

/**
 * СУРТАЛЧИЛГААНЫ БАННЕР — серверийн хаалга.
 *
 * `lib/banner.test.ts` нь харуулах дүрмийг барина. Энэ нь ХАДГАЛАХ хаалгыг:
 * UI-д талбар нуух нь хамгаалалт биш, procedure-ийг `fetch`-ээр гараар
 * дуудаж болно.
 */
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const sfx = `${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;
const BLOB = "https://pn.public.blob.vercel-storage.com";

let tenantId: string;
let userId: string;
let kept: { id: string }[] = [];

beforeAll(async () => {
  const tenant = await prisma.tenant.findFirst({ where: { slug: tenantSlug(), active: true } });
  if (!tenant) throw new Error("tenant алга — эхлээд seed");
  tenantId = tenant.id;

  const user = await prisma.user.findFirst({ select: { id: true } });
  if (!user) throw new Error("хэрэглэгч алга");
  userId = user.id;

  kept = await prisma.banner.findMany({ where: { tenantId }, select: { id: true } });
});

afterAll(async () => {
  await prisma.banner.deleteMany({ where: { tenantId, id: { notIn: kept.map((b) => b.id) } } });
  await prisma.newsActivity.deleteMany({ where: { tenantId, action: "banners", userId } });
  await prisma.$disconnect();
});

function caller(role: NewsRole) {
  const ctx: Ctx = {
    db: forTenant(tenantId),
    tenantId,
    session: { user: { id: userId }, expires: "" } as Ctx["session"],
    role,
  };
  return appRouter.createCaller(ctx);
}

const row = (over: Record<string, unknown> = {}) => ({
  imageUrl: `${BLOB}/${sfx}.jpg`,
  kind: "image" as const,
  placement: "home" as const,
  paid: true,
  amount: 0,
  ...over,
});

describe("studioAdmin.banners", () => {
  it("баннер хадгалагдана", async () => {
    await caller("SUPER").studioAdmin.banners({
      rows: [row({ title: `${sfx}-нэг`, linkUrl: "https://a.mn" })],
    });
    const saved = await prisma.banner.findFirst({ where: { tenantId, title: `${sfx}-нэг` } });
    expect(saved?.linkUrl).toBe("https://a.mn");
    expect(saved?.placement).toBe("home");
  });

  it("blob БИШ хостын медиа татгалзана", async () => {
    await expect(
      caller("SUPER").studioAdmin.banners({ rows: [row({ imageUrl: "https://evil.mn/a.jpg" })] }),
    ).rejects.toThrow();
  });

  it("javascript: холбоос татгалзана", async () => {
    await expect(
      caller("SUPER").studioAdmin.banners({ rows: [row({ linkUrl: "javascript:alert(1)" })] }),
    ).rejects.toThrow(/http/i);
  });

  it("дуусах огноо нь эхлэхээс өмнө бол татгалзана", async () => {
    await expect(
      caller("SUPER").studioAdmin.banners({
        rows: [row({ startsOn: "2026-12-10", endsOn: "2026-12-01" })],
      }),
    ).rejects.toThrow(/огноо/i);
  });

  it("танихгүй байршил татгалзана", async () => {
    await expect(
      caller("SUPER").studioAdmin.banners({ rows: [row({ placement: "хакер" })] }),
    ).rejects.toThrow();
  });

  it("сэтгүүлч баннер засахгүй", async () => {
    await expect(
      caller("REPORTER").studioAdmin.banners({ rows: [row()] }),
    ).rejects.toThrow(/FORBIDDEN|эрх/i);
  });

  it("хадгалалт нь өмнөхийг бүрэн СОЛИНО — дараалал нь мөрийн дараалал", async () => {
    await caller("SUPER").studioAdmin.banners({
      rows: [row({ title: `${sfx}-a` }), row({ title: `${sfx}-b` })],
    });
    const saved = await prisma.banner.findMany({
      where: { tenantId, title: { startsWith: sfx } },
      orderBy: { order: "asc" },
    });
    expect(saved.map((b) => b.title)).toEqual([`${sfx}-a`, `${sfx}-b`]);
  });
});

/**
 * ДЭД АНГИЛАЛ.
 *
 * Схемд `parentId` ба модны холбоо ЭХНЭЭСЭЭ байсан ч тохиргооны самбар
 * түүнийг огт харуулдаггүй байв: самбарын гарчиг «Ангилал ба дэд
 * ангилал» гэж амлаад, доор нь зөвхөн хавтгай жагсаалт байв.
 *
 * Гүн нь НЭГ давхар: «дэд ангилал»-ын дэд ангилал нь цэсийг гурван
 * шатлалт болгож, уншигчийг төөрөгдүүлнэ. Мөн мөчлөг үүсгэх боломжийг
 * хаана — өөрийгөө эцэг болгосон ангилал нь жагсаалтыг хязгааргүй
 * давтана.
 */
describe("studioAdmin.categories — дэд ангилал", () => {
  const sfx2 = `sub-${sfx}`;
  const P1 = `${sfx2}-parent`;
  const C1 = `${sfx2}-child`;

  afterAll(async () => {
    await prisma.newsCategory.deleteMany({ where: { tenantId, slug: { startsWith: sfx2 } } });
  });

  /** Байгаа ангиллуудыг хэвээр нь үлдээж, шинээр хоёрыг нэмнэ. */
  async function currentRows() {
    const all = await prisma.newsCategory.findMany({
      where: { tenantId },
      orderBy: { order: "asc" },
      select: { id: true, slug: true, name: true, inMenu: true, parentId: true },
    });
    /*
     * `parentSlug`-ийг ЗААВАЛ буцаана. Бодит UI нь бүх мөрийг эцэгтэйгээ
     * хамт илгээдэг: эс бөгөөс хадгалах бүрт модны холбоо арилна.
     */
    const bySlug = new Map(all.map((c) => [c.id, c.slug]));
    return all.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      inMenu: c.inMenu,
      parentSlug: c.parentId ? (bySlug.get(c.parentId) ?? "") : "",
    }));
  }

  it("эцэг ангилал зааж өгч болно", async () => {
    const rows = await currentRows();
    await caller("SUPER").studioAdmin.categories({
      rows: [
        ...rows,
        { slug: P1, name: "Эцэг", inMenu: true },
        { slug: C1, name: "Хүүхэд", inMenu: false, parentSlug: P1 },
      ],
    });

    const parent = await prisma.newsCategory.findFirst({ where: { tenantId, slug: P1 } });
    const child = await prisma.newsCategory.findFirst({ where: { tenantId, slug: C1 } });
    expect(child?.parentId).toBe(parent?.id);
  });

  it("эцгийг нь салгаж болно", async () => {
    const rows = await currentRows();
    await caller("SUPER").studioAdmin.categories({
      rows: rows.map((r) => (r.slug === C1 ? { ...r, parentSlug: "" } : r)),
    });
    const child = await prisma.newsCategory.findFirst({ where: { tenantId, slug: C1 } });
    expect(child?.parentId).toBeNull();
  });

  it("өөрийгөө эцэг болгохыг татгалзана", async () => {
    const rows = await currentRows();
    await expect(
      caller("SUPER").studioAdmin.categories({
        rows: rows.map((r) => (r.slug === C1 ? { ...r, parentSlug: C1 } : r)),
      }),
    ).rejects.toThrow(/өөрийгөө/i);
  });

  it("байхгүй эцгийг татгалзана", async () => {
    const rows = await currentRows();
    await expect(
      caller("SUPER").studioAdmin.categories({
        rows: rows.map((r) => (r.slug === C1 ? { ...r, parentSlug: "baihgui-angilal" } : r)),
      }),
    ).rejects.toThrow(/олдсонгүй/i);
  });

  it("хоёр давхар гүнийг татгалзана", async () => {
    const rows = await currentRows();
    await caller("SUPER").studioAdmin.categories({
      rows: rows.map((r) => (r.slug === C1 ? { ...r, parentSlug: P1 } : r)),
    });

    const again = await currentRows();
    await expect(
      caller("SUPER").studioAdmin.categories({
        rows: [...again, { slug: `${sfx2}-ach`, name: "Ач", inMenu: false, parentSlug: C1 }],
      }),
    ).rejects.toThrow(/нэг давхар|дэд ангилал/i);
  });
});
