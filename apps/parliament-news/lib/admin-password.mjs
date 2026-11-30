/**
 * Редакцын админы нууц үг — ЗОХИОХ тал.
 *
 * `.mjs` нь санаатай: `scripts/admin-password.mjs` (жирийн Node) ба
 * vitest (Vite-аар TS) ХОЁУЛАА үүнийг импортлоно. `lib/db-guard.mjs`-ийн
 * журам.
 *
 * ЭНЭ ФАЙЛЫГ КЛИЕНТ БҮРЭЛДЭХҮҮН ИМПОРТЛОХГҮЙ: `node:crypto` нь хөтчид
 * багцлагдахгүй бөгөөд webpack build-ыг унагаана. Хөтөчид хэрэгтэй
 * шалгуурууд нь `lib/password-rules.mjs` дотор, Node-гүйгээр.
 */
import { randomBytes } from "node:crypto";

export { MIN_LENGTH, passwordProblem } from "./password-rules.mjs";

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
