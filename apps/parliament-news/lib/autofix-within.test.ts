import { describe, it, expect } from "vitest";
import { autoFix } from "./autofix";
import { autoFixWithin } from "./autofix-within";

/**
 * Энэ нь онол биш. 2026-11-30: сэтгүүлч нийтлэл бичээд хадгалахад
 * текст нь алга болж байв. Шалтгаан нь товч агуулга 300/300 дүүрэн
 * байхад `autoFix` цэгийн дараа зай нэмж 301 болгосон — сервер
 * МЭДЭЭГ БҮХЭЛД НЬ татгалзаж, биет нь хэзээ ч хадгалагдаагүй.
 */
describe("autoFixWithin", () => {
  it("засвар нь уртасгадаг гэдгийг баталъя", () => {
    const raw = "Тэр гэв.Дараа нь явлаа.";
    expect(autoFix(raw).length).toBeGreaterThan(raw.length);
  });

  it("багтвал засварыг хэрэглэнэ", () => {
    const raw = "Тэр гэв.Дараа нь явлаа.";
    expect(autoFixWithin(raw, 100)).toBe(autoFix(raw));
  });

  it("хязгаараас хэтрэх бол ХҮНИЙ бичсэнийг үлдээнэ", () => {
    const raw = "Тэр гэв.Дараа нь явлаа.";
    expect(autoFixWithin(raw, raw.length)).toBe(raw);
  });

  it("яг хязгаарт таарвал хэрэглэнэ", () => {
    const raw = "Тэр гэв.Дараа";
    const fixed = autoFix(raw);
    expect(autoFixWithin(raw, fixed.length)).toBe(fixed);
  });

  it("засвар богиносгодог тохиолдолд ч ажиллана", () => {
    const raw = "Нэг    хоёр";
    expect(autoFixWithin(raw, 100)).toBe(autoFix(raw));
  });

  it("хоосон текст эвдрэхгүй", () => {
    expect(autoFixWithin("", 10)).toBe("");
  });
});
