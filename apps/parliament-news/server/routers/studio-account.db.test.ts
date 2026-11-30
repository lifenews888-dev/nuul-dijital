import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@nuul/db-news";
import type { NewsRole } from "@nuul/db-news";
import { tenantSlug } from "@/lib/tenant";
import { forTenant } from "@/lib/tenant-db";
import type { Ctx } from "@/lib/trpc";
import { appRouter } from "./index";

/**
 * НУУЦ ҮГ БА ГИШҮҮНЧЛЭЛ — серверийн хаалга.
 *
 * Студид нууц үг солих боломж урьд нь БАЙГААГҮЙ: мартсан хүнийг
 * терминалаас л сэргээдэг байв. Одоо байгаа тул хаалга нь илүү чухал —
 * эдгээр procedure-ууд нь хүнийг системээс гаргаж, өөр хүний бүртгэлийг
 * эзэмших боломжтой хоёр үйлдэл.
 *
 * UI-д товч нуух нь хамгаалалт БИШ: procedure-ийг `fetch`-ээр гараар
 * дуудаж болно. Иймд эрх бүрийг ЭНД барина.
 */
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const sfx = `${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;
const OLD = "huuchin-nuuts-ug-2026";

let tenantId: string;
let superId: string;
let targetId: string;

/** Туршилтын хэрэглэгч — тенантад гишүүнээр нэмнэ. */
async function makeUser(tag: string, role: NewsRole) {
  const user = await prisma.user.create({
    data: {
      email: `acct-${tag}-${sfx}@parlamentnews.local`,
      name: `тест ${tag}`,
      password: await bcrypt.hash(OLD, 10),
    },
  });
  await prisma.tenantMember.create({
    data: { tenantId, userId: user.id, role, active: true },
  });
  return user.id;
}

beforeAll(async () => {
  const tenant = await prisma.tenant.findFirst({ where: { slug: tenantSlug(), active: true } });
  if (!tenant) throw new Error("tenant алга — эхлээд seed");
  tenantId = tenant.id;

  superId = await makeUser("super", "SUPER");
  targetId = await makeUser("target", "REPORTER");
});

afterAll(async () => {
  await prisma.newsActivity.deleteMany({
    where: { tenantId, userId: { in: [superId, targetId] } },
  });
  await prisma.tenantMember.deleteMany({ where: { userId: { in: [superId, targetId] } } });
  await prisma.user.deleteMany({ where: { id: { in: [superId, targetId] } } });
  await prisma.$disconnect();
});

function caller(userId: string, role: NewsRole) {
  const ctx: Ctx = {
    db: forTenant(tenantId),
    tenantId,
    session: { user: { id: userId }, expires: "" } as Ctx["session"],
    role,
  };
  return appRouter.createCaller(ctx);
}

const hashOf = async (id: string) =>
  (await prisma.user.findFirst({ where: { id }, select: { password: true } }))?.password ?? "";

describe("studioAccount.password — өөрийн нууц үг", () => {
  it("ХУУЧИН нууц үг буруу бол татгалзана", async () => {
    await expect(
      caller(targetId, "REPORTER").studioAccount.password({
        current: "buruu-huuchin-ug-1",
        next: "shine-nuuts-ug-2026",
      }),
    ).rejects.toThrow(/буруу/i);
  });

  it("ШИНЭ нууц үг хэт богино бол татгалзана", async () => {
    await expect(
      caller(targetId, "REPORTER").studioAccount.password({ current: OLD, next: "богино1" }),
    ).rejects.toThrow(/богино/i);
  });

  it("шинэ нь хуучинтайгаа ижил бол татгалзана", async () => {
    await expect(
      caller(targetId, "REPORTER").studioAccount.password({ current: OLD, next: OLD }),
    ).rejects.toThrow(/өөр/i);
  });

  it("зөв бол нууц үг СОЛИГДОНО", async () => {
    const before = await hashOf(targetId);
    const next = `solison-nuuts-ug-${sfx}`;

    await caller(targetId, "REPORTER").studioAccount.password({ current: OLD, next });

    const after = await hashOf(targetId);
    expect(after).not.toBe(before);
    expect(await bcrypt.compare(next, after)).toBe(true);

    /** Дараагийн тестүүдэд хуучин нууц үгээ эргүүлж тавина. */
    await prisma.user.update({
      where: { id: targetId },
      data: { password: await bcrypt.hash(OLD, 10) },
    });
  });
});

describe("studioAdmin.memberPassword — өөр хүний нууц үг", () => {
  it("супер админ БИШ бол татгалзана", async () => {
    await expect(
      caller(targetId, "CHIEF").studioAdmin.memberPassword({ userId: superId }),
    ).rejects.toThrow(/супер/i);
  });

  it("ӨӨРИЙНХӨӨ нууц үгийг энэ замаар солихгүй", async () => {
    await expect(
      caller(superId, "SUPER").studioAdmin.memberPassword({ userId: superId }),
    ).rejects.toThrow(/өөрийн/i);
  });

  it("энэ тенантын гишүүн биш хүнд хүрэхгүй", async () => {
    const outsider = await prisma.user.create({
      data: { email: `outsider-${sfx}@parlamentnews.local`, name: "гадны" },
    });
    await expect(
      caller(superId, "SUPER").studioAdmin.memberPassword({ userId: outsider.id }),
    ).rejects.toThrow(/олдсонгүй/i);
    await prisma.user.delete({ where: { id: outsider.id } });
  });

  it("нууц үг өгөөгүй бол ЗОХИОЖ буцаана", async () => {
    const before = await hashOf(targetId);
    const res = await caller(superId, "SUPER").studioAdmin.memberPassword({ userId: targetId });

    expect(res.password).toMatch(/^[A-Za-z0-9_-]{20,}$/);
    const after = await hashOf(targetId);
    expect(after).not.toBe(before);
    expect(await bcrypt.compare(res.password, after)).toBe(true);
  });

  it("өгсөн нууц үг хэт богино бол татгалзана", async () => {
    await expect(
      caller(superId, "SUPER").studioAdmin.memberPassword({ userId: targetId, password: "богино1" }),
    ).rejects.toThrow(/богино/i);
  });

  it("бүртгэлд нууц үг ҮЛДЭХГҮЙ", async () => {
    const res = await caller(superId, "SUPER").studioAdmin.memberPassword({ userId: targetId });
    const log = await prisma.newsActivity.findFirst({
      where: { tenantId, userId: superId, action: "member-password" },
      orderBy: { createdAt: "desc" },
    });
    expect(log).toBeTruthy();
    expect(log?.note ?? "").not.toContain(res.password);
  });
});

describe("studioAdmin.memberRemove — багаас хасах", () => {
  it("супер админ БИШ бол татгалзана", async () => {
    await expect(
      caller(targetId, "CHIEF").studioAdmin.memberRemove({ userId: superId }),
    ).rejects.toThrow(/супер/i);
  });

  it("ӨӨРИЙГӨӨ хасахгүй", async () => {
    await expect(
      caller(superId, "SUPER").studioAdmin.memberRemove({ userId: superId }),
    ).rejects.toThrow(/өөрийгөө/i);
  });

  it("гишүүнийг хасна — ХЭРЭГЛЭГЧ ба мэдээ нь үлдэнэ", async () => {
    const victimId = await makeUser("victim", "REPORTER");

    await caller(superId, "SUPER").studioAdmin.memberRemove({ userId: victimId });

    const member = await prisma.tenantMember.findFirst({ where: { tenantId, userId: victimId } });
    expect(member).toBeNull();

    const user = await prisma.user.findFirst({ where: { id: victimId } });
    expect(user).toBeTruthy();

    await prisma.newsActivity.deleteMany({ where: { tenantId, userId: superId } });
    await prisma.user.delete({ where: { id: victimId } });
  });

  it("СҮҮЛЧИЙН супер админыг хасахгүй", async () => {
    /** Жинхэнэ супер админыг энэ тенантад дангаар нь үлдээж шалгана. */
    const otherId = await makeUser("other-super", "SUPER");
    const supers = await prisma.tenantMember.findMany({
      where: { tenantId, role: "SUPER", active: true },
      select: { userId: true },
    });
    const victims = supers.map((m) => m.userId).filter((id) => id !== otherId);

    await prisma.tenantMember.updateMany({
      where: { tenantId, userId: { in: victims } },
      data: { active: false },
    });

    await expect(
      caller(otherId, "SUPER").studioAdmin.memberRemove({ userId: otherId }),
    ).rejects.toThrow();

    const second = await makeUser("second-super", "SUPER");
    await expect(
      caller(second, "SUPER").studioAdmin.memberRemove({ userId: otherId }),
    ).resolves.toBeTruthy();

    await prisma.tenantMember.updateMany({
      where: { tenantId, userId: { in: victims } },
      data: { active: true },
    });
    await prisma.tenantMember.deleteMany({ where: { userId: { in: [otherId, second] } } });
    await prisma.user.deleteMany({ where: { id: { in: [otherId, second] } } });
    await prisma.newsActivity.deleteMany({ where: { tenantId, userId: { in: [otherId, second] } } });
  });
});

/**
 * АЖИЛТАН НЭМЭХ — вэб формоор.
 *
 * Урьд нь зөвхөн терминалаар (`pnpm db:seed:member`) нэмдэг байв. Редакцын
 * ерөнхий эрхлэгч шөнө дунд серверт нэвтэрч чадахгүй; шинэ сурвалжлагч
 * ажилдаа ороход түүнийг хэн нэгэн инженерээр дамжуулж нэмэх шаардлагатай
 * болдог байв — бодит редакцад ажилладаггүй журам.
 *
 * Нууц үг нь СЕРВЕР дээр зохиогдож, хариуд НЭГ УДАА буцна: хөтчөөс
 * сервер рүү нууц үг явахгүй тул вэб формын сонгодог эрсдэл үүсэхгүй.
 */
describe("studioAdmin.memberCreate — ажилтан нэмэх", () => {
  const made: string[] = [];

  afterAll(async () => {
    await prisma.tenantMember.deleteMany({ where: { userId: { in: made } } });
    await prisma.user.deleteMany({ where: { id: { in: made } } });
  });

  it("супер админ БИШ бол татгалзана", async () => {
    await expect(
      caller(targetId, "CHIEF").studioAdmin.memberCreate({
        email: `nemelt-1-${sfx}@parlamentnews.local`,
        name: "Б. Болд",
        role: "REPORTER",
      }),
    ).rejects.toThrow(/супер/i);
  });

  it("имэйл хэлбэргүй бол татгалзана", async () => {
    await expect(
      caller(superId, "SUPER").studioAdmin.memberCreate({
        email: "imeil bish",
        name: "Б. Болд",
        role: "REPORTER",
      }),
    ).rejects.toThrow(/имэйл|хоосон зай/i);
  });

  it("нэргүй бол татгалзана", async () => {
    await expect(
      caller(superId, "SUPER").studioAdmin.memberCreate({
        email: `nemelt-2-${sfx}@parlamentnews.local`,
        name: "  ",
        role: "REPORTER",
      }),
    ).rejects.toThrow(/нэр/i);
  });

  it("шинэ хүнийг үүсгээд нууц үгийг НЭГ УДАА буцаана", async () => {
    const email = `nemelt-3-${sfx}@parlamentnews.local`;
    const res = await caller(superId, "SUPER").studioAdmin.memberCreate({
      email,
      name: "Б. Болд",
      role: "REPORTER",
    });

    expect(res.password).toMatch(/^[A-Za-z0-9_-]{20,}$/);

    const user = await prisma.user.findFirst({ where: { email } });
    expect(user).toBeTruthy();
    if (user) made.push(user.id);
    expect(user?.name).toBe("Б. Болд");

    const member = await prisma.tenantMember.findFirst({
      where: { tenantId, userId: user?.id ?? "" },
    });
    expect(member?.role).toBe("REPORTER");
    expect(member?.active).toBe(true);
  });

  it("имэйлийг жижиг үсгээр хадгална", async () => {
    const email = `NemelT-4-${sfx}@Parlamentnews.Local`;
    await caller(superId, "SUPER").studioAdmin.memberCreate({
      email,
      name: "Г. Сараа",
      role: "MEDIA",
    });
    const user = await prisma.user.findFirst({ where: { email: email.toLowerCase() } });
    expect(user).toBeTruthy();
    if (user) made.push(user.id);
  });

  it("аль хэдийн гишүүн бол татгалзана", async () => {
    await expect(
      caller(superId, "SUPER").studioAdmin.memberCreate({
        email: `acct-target-${sfx}@parlamentnews.local`,
        name: "Давхар",
        role: "REPORTER",
      }),
    ).rejects.toThrow(/гишүүн/i);
  });

  it("бүртгэлд нууц үг ҮЛДЭХГҮЙ", async () => {
    const email = `nemelt-5-${sfx}@parlamentnews.local`;
    const res = await caller(superId, "SUPER").studioAdmin.memberCreate({
      email,
      name: "Д. Батаа",
      role: "ANALYST",
    });
    const user = await prisma.user.findFirst({ where: { email } });
    if (user) made.push(user.id);

    const log = await prisma.newsActivity.findFirst({
      where: { tenantId, userId: superId, action: "member-add" },
      orderBy: { createdAt: "desc" },
    });
    expect(log).toBeTruthy();
    expect(log?.note ?? "").not.toContain(res.password);
  });
});

/**
 * АЖИЛТНЫ ЗУРАГ.
 *
 * `User.image` талбар схемд эхнээсээ байсан ч хаана ч хэрэглэгдээгүй:
 * сэтгүүлч өөрийн зургаа тавих, захирлын зургийг админ тавих зам
 * байгаагүй. Хоёулаа хэрэгтэй — редакцад шинэ хүн ороход өөрөө
 * тавина, харин удирдлагын зургийг ихэвчлэн админ оруулдаг.
 *
 * Хаяг нь МАНАЙ blob байх ёстой: дурын хаяг зөвшөөрвөл студийн
 * хэрэглэгч бүр гадны сервер рүү заасан зураг тавьж, уншигчийн IP
 * цуглуулах боломж нээнэ.
 */
describe("ажилтны зураг", () => {
  const BLOB = "https://x.public.blob.vercel-storage.com/avatar.webp";

  it("өөрийн зургаа тавина", async () => {
    await caller(targetId, "REPORTER").studioAccount.avatar({ url: BLOB });
    const u = await prisma.user.findFirst({ where: { id: targetId }, select: { image: true } });
    expect(u?.image).toBe(BLOB);
  });

  it("өөрийн зургаа хасна", async () => {
    await caller(targetId, "REPORTER").studioAccount.avatar({ url: null });
    const u = await prisma.user.findFirst({ where: { id: targetId }, select: { image: true } });
    expect(u?.image).toBeNull();
  });

  it("гадны хаягийг авахгүй", async () => {
    await expect(
      caller(targetId, "REPORTER").studioAccount.avatar({ url: "https://evil.example/a.jpg" }),
    ).rejects.toThrow(/хаяг/i);
  });

  it("супер админ ӨӨР хүний зургийг тавина", async () => {
    await caller(superId, "SUPER").studioAdmin.memberAvatar({ userId: targetId, url: BLOB });
    const u = await prisma.user.findFirst({ where: { id: targetId }, select: { image: true } });
    expect(u?.image).toBe(BLOB);

    await caller(superId, "SUPER").studioAdmin.memberAvatar({ userId: targetId, url: null });
  });

  it("супер админ БИШ бол өөр хүнийх рүү хүрэхгүй", async () => {
    await expect(
      caller(targetId, "CHIEF").studioAdmin.memberAvatar({ userId: superId, url: BLOB }),
    ).rejects.toThrow(/супер/i);
  });

  it("энэ тенантын гишүүн биш хүнд хүрэхгүй", async () => {
    const outsider = await prisma.user.create({
      data: { email: `avatar-outsider-${sfx}@parlamentnews.local`, name: "гадны" },
    });
    await expect(
      caller(superId, "SUPER").studioAdmin.memberAvatar({ userId: outsider.id, url: BLOB }),
    ).rejects.toThrow(/олдсонгүй/i);
    await prisma.user.delete({ where: { id: outsider.id } });
  });
});

/**
 * АЖИЛТНЫ МЭДЭЭЛЭЛ — албан тушаал, танилцуулга, утас.
 *
 * Эдгээр нь `TenantMember` дээр, `User` дээр БИШ: албан тушаал нь
 * РЕДАКЦЫН зүйл. Нэг хүн хоёр редакцад өөр албан тушаалтай байж болно,
 * харин нэр, зураг нь түүний өөрийнх.
 *
 * ҮҮРГЭЭС ялгаатай: үүрэг нь юу ЗАСАЖ чадахыг, албан тушаал нь хүн юу
 * ХИЙДГИЙГ хэлнэ. Супер админ эрхтэй хүн «Гүйцэтгэх захирал» байж болно.
 */
describe("ажилтны мэдээлэл", () => {
  const read = (userId: string) =>
    prisma.tenantMember.findFirst({
      where: { tenantId, userId },
      select: { title: true, bio: true, phone: true },
    });

  it("өөрийн мэдээллээ засна", async () => {
    await caller(targetId, "REPORTER").studioAccount.profile({
      title: "Улс төрийн сурвалжлагч",
      bio: "УИХ-ын чуулган хариуцдаг.",
      phone: "+976 9911 2233",
    });
    const m = await read(targetId);
    expect(m?.title).toBe("Улс төрийн сурвалжлагч");
    expect(m?.bio).toBe("УИХ-ын чуулган хариуцдаг.");
    expect(m?.phone).toBe("+976 9911 2233");
  });

  it("хоосон мөр нь ХАСНА гэсэн утгатай", async () => {
    await caller(targetId, "REPORTER").studioAccount.profile({
      title: "",
      bio: "   ",
      phone: "",
    });
    const m = await read(targetId);
    expect(m?.title).toBeNull();
    expect(m?.bio).toBeNull();
    expect(m?.phone).toBeNull();
  });

  it("хэт урт албан тушаалыг авахгүй", async () => {
    await expect(
      caller(targetId, "REPORTER").studioAccount.profile({ title: "а".repeat(81) }),
    ).rejects.toThrow();
  });

  it("супер админ ӨӨР хүний мэдээллийг засна", async () => {
    await caller(superId, "SUPER").studioAdmin.memberProfile({
      userId: targetId,
      title: "Гүйцэтгэх захирал",
    });
    expect((await read(targetId))?.title).toBe("Гүйцэтгэх захирал");
  });

  it("супер админ БИШ бол өөр хүнийх рүү хүрэхгүй", async () => {
    await expect(
      caller(targetId, "CHIEF").studioAdmin.memberProfile({ userId: superId, title: "Хакер" }),
    ).rejects.toThrow(/супер/i);
  });

  it("энэ тенантын гишүүн биш хүнд хүрэхгүй", async () => {
    const outsider = await prisma.user.create({
      data: { email: `profile-outsider-${sfx}@parlamentnews.local`, name: "гадны" },
    });
    await expect(
      caller(superId, "SUPER").studioAdmin.memberProfile({ userId: outsider.id, title: "X" }),
    ).rejects.toThrow(/олдсонгүй/i);
    await prisma.user.delete({ where: { id: outsider.id } });
  });

  it("өгөөгүй талбарыг ХӨНДӨХГҮЙ", async () => {
    await caller(targetId, "REPORTER").studioAccount.profile({
      title: "Сурвалжлагч",
      phone: "+976 8800 1122",
    });
    await caller(targetId, "REPORTER").studioAccount.profile({ title: "Ахлах сурвалжлагч" });

    const m = await read(targetId);
    expect(m?.title).toBe("Ахлах сурвалжлагч");
    expect(m?.phone).toBe("+976 8800 1122");
  });
});
