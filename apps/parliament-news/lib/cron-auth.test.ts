import { describe, expect, it } from "vitest";

import { cronAllowed } from "./cron-auth";

const CRON = "cron-secret-aaa";
const MANUAL = "manual-secret-bbb";

describe("cronAllowed", () => {
  it("нэг ч нууц үг тохируулаагүй бол хаана", () => {
    expect(cronAllowed(`Bearer ${CRON}`, [])).toBe(false);
    expect(cronAllowed(`Bearer ${CRON}`, [undefined, null, "", "   "])).toBe(false);
  });

  /*
   * ЭНЭ нь үндсэн алдаа байв. Vercel Cron нь өөрийн `CRON_SECRET`-ийг
   * явуулдаг — бидний сонголт биш, тэдний тогтсон журам. Код нь зөвхөн
   * `SOCIAL_DISPATCH_SECRET`-ийг хүлээж авдаг байсан тул cron бүр 404
   * аваад дараалал хэзээ ч цэвэрлэгдэхгүй байв.
   */
  it("Vercel-ийн CRON_SECRET-ийг хүлээн авна", () => {
    expect(cronAllowed(`Bearer ${CRON}`, [CRON, MANUAL])).toBe(true);
  });

  it("гараар дуудах нууц үгийг ч хүлээн авна", () => {
    expect(cronAllowed(`Bearer ${MANUAL}`, [CRON, MANUAL])).toBe(true);
  });

  it("аль нэг нь тохируулаагүй байсан ч нөгөөгөөр нь ажиллана", () => {
    expect(cronAllowed(`Bearer ${MANUAL}`, [undefined, MANUAL])).toBe(true);
    expect(cronAllowed(`Bearer ${CRON}`, [CRON, undefined])).toBe(true);
  });

  it("буруу нууц үгийг хаана", () => {
    expect(cronAllowed("Bearer өөр-утга", [CRON, MANUAL])).toBe(false);
  });

  it("толгой байхгүй бол хаана", () => {
    expect(cronAllowed(null, [CRON, MANUAL])).toBe(false);
    expect(cronAllowed("", [CRON, MANUAL])).toBe(false);
  });

  /** `Bearer` угтваргүй нүцгэн нууц үг нь хүчинтэй толгой БИШ. */
  it("Bearer угтваргүй бол хаана", () => {
    expect(cronAllowed(CRON, [CRON, MANUAL])).toBe(false);
  });

  /*
   * Нууц үгийн зай нь цэвэрлэгдэнэ: Vercel-ийн талбарт санамсаргүй орсон
   * хоосон зай нь cron-ийг чимээгүй унтраах ёсгүй.
   */
  it("нууц үгийн эргэн тойрны зайг тоохгүй", () => {
    expect(cronAllowed(`Bearer ${CRON}`, [`  ${CRON}  `])).toBe(true);
  });
});
