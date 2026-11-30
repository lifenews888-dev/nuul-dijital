import { describe, it, expect } from "vitest";
import {
  databaseTarget,
  assertTestDatabase,
  sameDatabase,
  adminEmailProblem,
} from "./db-guard.mjs";

/**
 * Яагаад энэ хамгаалалт БАЙХ ЁСТОЙ вэ:
 *
 * `vitest.setup.ts` нь монорепогийн үндсэн `.env`-ийг уншдаг. `.db.test.ts`
 * файлууд нь жинхэнэ мөр ҮҮСГЭЖ, УСТГАДАГ (`deleteMany`). Хэрэв хэн нэгэн
 * `NEWS_DATABASE_URL`-ыг Supabase руу чиглүүлбэл — жишээ нь `db push`
 * хийхийн тулд түр зуур — дараагийн `pnpm test:db` нь ҮЙЛДВЭРЛЭЛИЙН
 * мэдээг устгана. Алдааг нь гаргасан хойно нь мэдэх болно.
 *
 * Тестийг бодит сантай холбохоос нь ӨМНӨ зогсооно. Энэ нь тохиргооны
 * алдааг гэмтэл болохоос нь өмнө барих цорын ганц цэг.
 */

const LOCAL = "postgresql://parlament:pw@127.0.0.1:5447/parlamentnews";
const LOCALHOST = "postgresql://parlament:pw@localhost:5447/parlamentnews";
const SUPABASE =
  "postgresql://postgres.abcdefghijkl:pw@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true";

describe("databaseTarget", () => {
  it("локал хостыг local гэж ангилна", () => {
    expect(databaseTarget(LOCAL).kind).toBe("local");
    expect(databaseTarget(LOCALHOST).kind).toBe("local");
  });

  it("алсын хостыг remote гэж ангилна", () => {
    expect(databaseTarget(SUPABASE).kind).toBe("remote");
  });

  it("тохируулаагүйг none гэж ангилна", () => {
    expect(databaseTarget(undefined).kind).toBe("none");
    expect(databaseTarget("").kind).toBe("none");
  });

  it("задрахгүй мөрийг unparseable гэж ангилна", () => {
    expect(databaseTarget("энэ бол URL биш").kind).toBe("unparseable");
  });

  it("хост ба сангийн нэрийг гаргана — нууц үг гаргахгүй", () => {
    const t = databaseTarget(SUPABASE);
    expect(t.host).toBe("aws-0-ap-southeast-1.pooler.supabase.com");
    expect(t.database).toBe("postgres");
    expect(JSON.stringify(t)).not.toContain("pw");
  });
});

describe("assertTestDatabase", () => {
  it("локал сан дээр саад болохгүй", () => {
    expect(() => assertTestDatabase(LOCAL)).not.toThrow();
  });

  it("тохируулаагүй үед саад болохгүй", () => {
    // Prisma өөрөө ойлгомжтой алдаа өгнө — бид давхар дуугарахгүй.
    expect(() => assertTestDatabase(undefined)).not.toThrow();
  });

  it("алсын сан дээр ТАТГАЛЗАЖ, хостыг нэрлэнэ", () => {
    expect(() => assertTestDatabase(SUPABASE)).toThrow(
      /aws-0-ap-southeast-1\.pooler\.supabase\.com/,
    );
  });

  it("татгалзахдаа нууц үгийг ХЭВЛЭХГҮЙ", () => {
    try {
      assertTestDatabase(SUPABASE);
      throw new Error("татгалзаагүй");
    } catch (err) {
      expect(String(err)).not.toContain("pw@");
    }
  });

  it("задрахгүй мөр дээр ТАТГАЛЗАНА — нотлох аргагүй бол зөвшөөрөхгүй", () => {
    expect(() => assertTestDatabase("энэ бол URL биш")).toThrow();
  });
});

describe("sameDatabase", () => {
  it("ижил хост, ижил сан бол үнэн", () => {
    expect(sameDatabase(SUPABASE, SUPABASE)).toBe(true);
  });

  it("ижил хост, ӨӨР сан бол худал", () => {
    expect(sameDatabase(SUPABASE, SUPABASE.replace("/postgres?", "/other?"))).toBe(false);
  });

  it("өөр хост бол худал", () => {
    expect(sameDatabase(SUPABASE, LOCAL)).toBe(false);
  });

  it("аль нэг нь тохируулаагүй бол худал", () => {
    expect(sameDatabase(undefined, SUPABASE)).toBe(false);
    expect(sameDatabase(SUPABASE, undefined)).toBe(false);
  });
});

/**
 * ADMIN_EMAIL нь имэйл, ӨӨР ЮУ Ч БИШ.
 *
 * 2026-11-30: `.env.parlamentnews.prod` дотор ADMIN_EMAIL мөрөнд имэйлийн
 * АРД нууц үг нэг зайгаар залгаж бичигдсэн. `seed.ts` нь мөрийг бүхэлд нь
 * имэйл гэж үзээд ТЭР ЧИГЭЭР нь хадгалсан тул үйлдвэрлэлийн админ
 * нэвтэрч чадахгүй болсон — «нууц үг буруу» гэсэн бичиг гарсан ч
 * бодитоор нь хаяг нь таарахгүй байв. Нууц үг нь мөн өгөгдлийн сангийн
 * имэйлийн талбарт ил хадгалагдсан.
 *
 * Иймд үр суухаас ӨМНӨ хэлбэрийг нь барина.
 */
describe("adminEmailProblem", () => {
  it("жирийн имэйлийг зөвшөөрнө", () => {
    expect(adminEmailProblem("sumkhuu@parlamentnews.mn")).toBeNull();
  });

  it("том үсэг, захын хоосон зайг зөвшөөрнө", () => {
    expect(adminEmailProblem("  Sumkhuu@Parlamentnews.MN  ")).toBeNull();
  });

  it("тохируулаагүй бол гомдоллоно", () => {
    expect(adminEmailProblem("")).toMatch(/алга/);
    expect(adminEmailProblem(undefined)).toMatch(/алга/);
  });

  it("ДУНДАА хоосон зайтай бол гомдоллоно — нууц үг наалдсан байж мэднэ", () => {
    const problem = adminEmailProblem("sumkhuu@parlamentnews.mn Nuuts123!");
    expect(problem).toMatch(/хоосон зай/);
  });

  it("гомдол нь утгыг нь ДАВТАХГҮЙ — тэр нь нууц үг байж мэднэ", () => {
    const problem = adminEmailProblem("sumkhuu@parlamentnews.mn Nuuts123!");
    expect(problem).not.toContain("Nuuts123!");
  });

  it("@ байхгүй бол гомдоллоно", () => {
    expect(adminEmailProblem("sumkhuu")).toMatch(/имэйл/);
  });

  it("домэйнд цэг байхгүй бол гомдоллоно", () => {
    expect(adminEmailProblem("sumkhuu@localhost")).toMatch(/имэйл/);
  });

  it("@ нь олон бол гомдоллоно", () => {
    expect(adminEmailProblem("a@b@parlamentnews.mn")).toMatch(/имэйл/);
  });
});
