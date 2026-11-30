import { describe, it, expect } from "vitest";
import { generatePassword, passwordProblem } from "./admin-password.mjs";

/**
 * Редакцын админы нууц үгийг тавих хэрэгслийн ЦЭВЭР хэсэг.
 *
 * Яагаад тусдаа модуль вэ: `scripts/admin-password.mjs` нь өгөгдлийн санд
 * холбогддог тул тестэд хэцүү. Шийдвэр гаргадаг хэсгүүд нь — нууц үг
 * зохиох, хүлээн авах эсэхийг шийдэх — цэвэр функц байж болно.
 *
 * Студид нууц үг солих хуудас БАЙХГҮЙ (2026-11-30). Иймд энэ скрипт нь
 * админы нууц үгийг солих ЦОРЫН ГАНЦ зам — чимээгүй бүтэлгүйтэх нь
 * хүнийг системээсээ гадна үлдээнэ.
 */

describe("generatePassword", () => {
  it("хангалттай урт", () => {
    expect(generatePassword().length).toBeGreaterThanOrEqual(20);
  });

  it("дуудалт бүрт өөр", () => {
    const seen = new Set(Array.from({ length: 50 }, () => generatePassword()));
    expect(seen.size).toBe(50);
  });

  it("зөвхөн аюулгүй тэмдэгт — хашилт, хоосон зай, ташуу зураас байхгүй", () => {
    for (let i = 0; i < 50; i += 1) {
      expect(generatePassword()).toMatch(/^[A-Za-z0-9_-]+$/);
    }
  });

  it("өөрөө зохиосон нууц үг нь өөрийнхөө шалгуурыг давна", () => {
    expect(passwordProblem(generatePassword())).toBeNull();
  });
});

describe("passwordProblem", () => {
  it("хүчтэй нууц үгийг зөвшөөрнө", () => {
    expect(passwordProblem("urt-bas-hetsuu-nuuts-2026")).toBeNull();
  });

  it("тохируулаагүй бол гомдоллоно", () => {
    expect(passwordProblem("")).toMatch(/алга/);
    expect(passwordProblem(undefined)).toMatch(/алга/);
  });

  it("богино бол гомдоллоно", () => {
    expect(passwordProblem("богино12")).toMatch(/богино/);
  });

  it("захын хоосон зайтай бол гомдоллоно — хуулахад зүгээр л алдагддаг", () => {
    expect(passwordProblem("  zov-urt-nuuts-ug-2026  ")).toMatch(/хоосон зай/);
  });

  it("гомдол нь нууц үгийг ДАВТАХГҮЙ — алдааны бичиг лог руу ордог", () => {
    const secret = "богино12";
    expect(passwordProblem(secret)).not.toContain(secret);
  });
});
