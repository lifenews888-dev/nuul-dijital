/**
 * Редакцын админы нууц үг — зохиох ба хүлээн авах шалгуур.
 *
 * `.mjs` нь санаатай: `scripts/admin-password.mjs` (жирийн Node) ба
 * vitest (Vite-аар TS) ХОЁУЛАА үүнийг импортлоно. `lib/db-guard.mjs`-ийн
 * журам.
 */
import { randomBytes } from "node:crypto";

/** Хамгийн богино зөвшөөрөх урт. */
export const MIN_LENGTH = 12;

/**
 * Хүчтэй санамсаргүй нууц үг.
 *
 * `base64url` нь зөвхөн `A-Za-z0-9_-` өгнө. Яагаад тэр нь чухал вэ:
 * энэ нууц үг терминалаар хуулагдаж, нууц үгийн санд тавигдаж, заримдаа
 * `.env` мөрөнд бичигдэнэ. `"`, `'`, `$`, хоосон зай, ташуу зураас орвол
 * аль нэг дээр нь таслагдаж, «нууц үг буруу» гэсэн ойлгомжгүй алдаа
 * болдог. 24 байт нь ~190 бит энтропи — хангалттай илүү.
 *
 * @returns {string}
 */
export function generatePassword() {
  return randomBytes(24).toString("base64url");
}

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
