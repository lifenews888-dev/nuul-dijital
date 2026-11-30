import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MIN_LENGTH, passwordProblem } from "./password-rules.mjs";

/**
 * Энэ модулийг ХӨТӨЧ уншина (`components/studio/admin/account-form.tsx`).
 *
 * 2026-11-30: шалгуурууд нь `admin-password.mjs` дотор байсан ба тэр нь
 * `node:crypto`-г импортолдог. Клиент бүрэлдэхүүн зөвхөн `MIN_LENGTH`
 * авахаар түүнийг импортлоход webpack:
 *
 *   Module build failed: UnhandledSchemeError: Reading from
 *   "node:crypto" is not handled by plugins
 *
 * гэж бүхэл build-ыг унагав. `tsc`, `lint`, unit тест гурвуулаа ногоон
 * байсан — тэдгээр нь webpack ажиллуулдаггүй. Иймд дүрмийг ЭНД барина.
 */

/**
 * ТАЙЛБАРЫГ хасна. Энэ файлын толгойд `node:crypto` гэсэн үг тайлбар
 * болж бичигдсэн — дүрмийг прозод биш, КОДОД л хэрэглэнэ.
 */
const SOURCE = readFileSync(join(__dirname, "password-rules.mjs"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\/\/.*$/gm, "");

describe("хөтөчид аюулгүй эсэх", () => {
  it("Node-ийн модуль импортлохгүй", () => {
    expect(SOURCE).not.toMatch(/from\s+["']node:/);
    expect(SOURCE).not.toMatch(/require\(["']node:/);
  });

  it("Node-ийн суурь модулиудыг нэрээр нь ч импортлохгүй", () => {
    for (const mod of ["crypto", "fs", "path", "os", "child_process"]) {
      expect(SOURCE).not.toMatch(new RegExp(`from\\s+["']${mod}["']`));
    }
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

  it("MIN_LENGTH нь бодит хязгаартайгаа таарна", () => {
    expect(passwordProblem("a".repeat(MIN_LENGTH))).toBeNull();
    expect(passwordProblem("a".repeat(MIN_LENGTH - 1))).toMatch(/богино/);
  });
});
