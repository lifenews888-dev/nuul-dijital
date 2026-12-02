/**
 * Amounts in Mongolian words, as official documents write them:
 * 94 487 700 → "Ерэн дөрвөн сая дөрвөн зуун наян долоон мянга долоон зуун төгрөг".
 *
 * Every number before a unit takes its attributive form (гурван, арван, хорин…).
 */
const ONES = ["", "нэг", "хоёр", "гурван", "дөрвөн", "таван", "зургаан", "долоон", "найман", "есөн"];
const TENS = ["", "арван", "хорин", "гучин", "дөчин", "тавин", "жаран", "далан", "наян", "ерэн"];

function below1000(n: number): string {
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;
  return [h ? `${ONES[h]} зуун` : "", t ? TENS[t] : "", o ? ONES[o] : ""].filter(Boolean).join(" ");
}

export function mntInWords(amount: number): string {
  const n = Math.round(Math.abs(amount));
  if (n === 0) return "Тэг төгрөг";
  const groups: [number, string][] = [
    [Math.floor(n / 1e12) % 1000, "их наяд"],
    [Math.floor(n / 1e9) % 1000, "тэрбум"],
    [Math.floor(n / 1e6) % 1000, "сая"],
    // "мянган төгрөг" when nothing follows the thousands, "мянга" otherwise
    [Math.floor(n / 1e3) % 1000, n % 1000 === 0 ? "мянган" : "мянга"],
    [n % 1000, ""],
  ];
  const words = groups
    .filter(([v]) => v > 0)
    .map(([v, unit]) => [below1000(v), unit].filter(Boolean).join(" "))
    .join(" ");
  const text = `${words} төгрөг`.replace(/\s+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
