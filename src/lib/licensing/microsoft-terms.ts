/**
 * Microsoft-specific terms every buyer must see before paying.
 *
 * - MCA: Microsoft requires each customer to accept the Microsoft Customer
 *   Agreement before a CSP subscription can be created (MONT MCD refuses
 *   otherwise). We record who accepted and when.
 * - Seat reductions: under the new commerce experience, annual (and longer)
 *   subscriptions can be reduced or cancelled only within 7 calendar days of
 *   purchase, renewal or adding seats; after that the count is locked until
 *   renewal. Monthly plans can be reduced at the end of each month.
 */

export const MCA_URL = "https://www.microsoft.com/licensing/docs/customeragreement";

type Line = { vendorSlug?: string | null; termMonths: number };

export const isMicrosoftLine = (l: Line) => (l.vendorSlug ?? "").toLowerCase() === "microsoft";
export const hasMicrosoft = (items: Line[]) => items.some(isMicrosoftLine);
export const hasAnnualMicrosoft = (items: Line[]) => items.some((l) => isMicrosoftLine(l) && l.termMonths >= 12);
export const hasMonthlyMicrosoft = (items: Line[]) => items.some((l) => isMicrosoftLine(l) && l.termMonths > 0 && l.termMonths < 12);

/** Plain-language terms shown on the quotation, the email and the checkout. */
export function microsoftTerms(items: Line[]): string[] {
  if (!hasMicrosoft(items)) return [];
  const out: string[] = [];
  if (hasAnnualMicrosoft(items)) {
    out.push(
      "Жилийн (болон түүнээс урт) Microsoft лицензийн тоог хугацааны дунд бууруулах, цуцлах боломжгүй. Тоог хэзээ ч нэмж болно; бууруулах буюу цуцлах нь зөвхөн идэвхжсэн, сунгагдсан эсвэл тоо нэмэгдсэнээс хойш 7 хоногийн дотор (Microsoft-ын дүрэм), эсвэл дараагийн сунгалтын үед боломжтой."
    );
  }
  if (hasMonthlyMicrosoft(items)) {
    out.push("Сар бүрийн Microsoft лицензийн тоог дараагийн сарын эхэнд бууруулж болно.");
  }
  out.push(
    "Microsoft-ын лицензийг идэвхжүүлэхийн тулд захиалагч байгууллага Microsoft Customer Agreement (MCA)-ыг зөвшөөрсөн байх шаардлагатай."
  );
  return out;
}

/** What we store on the quote (inside the msTenant JSON) once the buyer accepts. */
export type McaAcceptance = {
  mcaAcceptedAt?: string;
  mcaAcceptedBy?: string;
  /** "checkout" — ticked by the buyer; "admin" — confirmed by phone/email and recorded by us */
  mcaVia?: "checkout" | "admin";
};
