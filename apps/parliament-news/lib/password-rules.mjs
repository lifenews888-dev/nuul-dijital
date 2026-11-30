/**
 * Нууц үгийн ШАЛГУУР — сервер ба ХӨТӨЧ хоёулаа уншина.
 *
 * ЯАГААД `admin-password.mjs`-ээс САЛСАН БЭ:
 *
 * Тэр модуль нь `node:crypto`-г импортолдог. Клиент бүрэлдэхүүн түүнийг
 * импортлоход webpack нь «Reading from "node:crypto" is not handled by
 * plugins» гэж BUILD-ЫГ УНАГААНА. 2026-11-30-нд яг ингэж болсон:
 * `account-form.tsx` нь зөвхөн `MIN_LENGTH`-ийг авахаар импортлоход
 * бүхэл build нь үйлдвэрлэл дээр унав.
 *
 * Энэ файлд Node-ийн модуль ХЭЗЭЭ Ч орохгүй. `lib/password-rules.test.ts`
 * нь түүнийг барина.
 */

/** Хамгийн богино зөвшөөрөх урт. */
export const MIN_LENGTH = 12;

/**
 * Нууц үг хүлээн авахуйц уу. Зүгээр бол `null`.
 *
 * Буцаах бичигт нууц үгийг ХЭЗЭЭ Ч оруулахгүй — алдааны бичиг нь лог,
 * CI-ийн гаралт, алдааны мэдээлэгч рүү ордог.
 *
 * @param {string | undefined | null} raw
 * @returns {string | null}
 */
export function passwordProblem(raw) {
  if (raw === undefined || raw === null || raw === "") return "Нууц үг алга.";

  if (raw !== raw.trim()) {
    return (
      "Нууц үгийн эхэнд эсвэл төгсгөлд хоосон зай байна. Хуулахад " +
      "ийм зай чимээгүй алдагддаг тул дараа нь нэвтэрч чадахгүй болно."
    );
  }

  if (raw.length < MIN_LENGTH) {
    return `Нууц үг хэт богино байна — хамгийн багадаа ${MIN_LENGTH} тэмдэгт.`;
  }

  return null;
}
