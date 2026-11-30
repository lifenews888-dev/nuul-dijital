import { describe, it, expect } from "vitest";
import { shouldAutosave, AUTOSAVE_DELAY_MS } from "./autosave";

/**
 * Сэтгүүлч нийтлэл бичиж байгаад хажуугийн цэс дарахад ажил нь
 * чимээгүй алдагддаг байв.
 */
const base = { dirty: true, busy: false, status: "DRAFT", hasTitle: true };

describe("shouldAutosave", () => {
  it("ноорог дээр ажиллана", () => {
    expect(shouldAutosave(base)).toBe(true);
  });

  it("буцаасан, хянагдаж буй дээр ч ажиллана", () => {
    expect(shouldAutosave({ ...base, status: "RETURNED" })).toBe(true);
    expect(shouldAutosave({ ...base, status: "REVIEW" })).toBe(true);
  });

  /*
   * Нийтлэгдсэн мэдээ бол уншигчдад ХАРАГДАЖ байгаа зүйл. Хагас
   * бичсэн өгүүлбэрийг тэр дор нь нийтэд гаргах нь улс төрийн мэдээнд
   * зүгээр нэг эвгүй биш.
   */
  it("нийтлэгдсэн мэдээг чимээгүй хадгалахгүй", () => {
    expect(shouldAutosave({ ...base, status: "PUBLISHED" })).toBe(false);
  });

  it("батлагдсан мэдээг ч хадгалахгүй — дараагийн алхам нь нийтлэх", () => {
    expect(shouldAutosave({ ...base, status: "APPROVED" })).toBe(false);
  });

  it("танихгүй төлөвт ажиллахгүй", () => {
    expect(shouldAutosave({ ...base, status: "ШИНЭ_ТӨЛӨВ" })).toBe(false);
  });

  it("өөрчлөлтгүй бол ажиллахгүй", () => {
    expect(shouldAutosave({ ...base, dirty: false })).toBe(false);
  });

  it("өөр хадгалалт явж байхад ажиллахгүй", () => {
    expect(shouldAutosave({ ...base, busy: true })).toBe(false);
  });

  it("гарчиггүй бол ажиллахгүй — сервер хүлээж авахгүй", () => {
    expect(shouldAutosave({ ...base, hasTitle: false })).toBe(false);
  });

  it("хүлээх хугацаа нь бичилтийг тасалдуулахааргүй", () => {
    expect(AUTOSAVE_DELAY_MS).toBeGreaterThanOrEqual(1500);
    expect(AUTOSAVE_DELAY_MS).toBeLessThanOrEqual(10_000);
  });
});
