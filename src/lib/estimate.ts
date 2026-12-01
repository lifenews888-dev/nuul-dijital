/**
 * Project-cost estimator.
 *
 * Gives an approximate price range (₮) for a brief. It is the starting point
 * for the admin, who confirms the final figure before the customer sees it.
 *
 * How it works (so the number can be defended in a meeting):
 *   1. Each service is a package with a base price and a list of features it
 *      already includes. An e-commerce build already has the cart, QPay,
 *      orders and admin — those are not charged again.
 *   2. Only features outside every chosen package are added, as "light" or
 *      "heavy" items.
 *   3. When several services are chosen, everything after the largest one is
 *      discounted (shared design, hosting, admin, testing).
 *   4. The range is the point estimate ±spread%, not a 3× band.
 *
 * Rates live in SiteSetting "estimateRates" (admin → Үнэлгээний тариф); the
 * defaults below are used until an admin saves their own. This file is pure so
 * the public calculator can use it too.
 *
 * All figures in Mongolian Tugrik (₮).
 */

export type EstimateItem = { label: string; min: number; max: number; note?: string };
export type Estimate = { min: number; max: number; mid: number; items: EstimateItem[] };

export type ServiceRate = { base: number; includes: string[] };
export type EstimateRates = {
  services: Record<string, ServiceRate>;
  /** Fallback package when the brief names no service. */
  defaultService: string;
  lightFeature: number;
  heavyFeature: number;
  heavyFeatures: string[];
  extraPage: number;
  pagesIncluded: number;
  branding: number;
  /** Discount on every service after the largest, % */
  bundleDiscountPct: number;
  /** Range half-width around the point estimate, % */
  spreadPct: number;
  roundTo: number;
};

export const FEATURE = {
  qpay: "Онлайн төлбөр (QPay)",
  orders: "Захиалгын систем",
  booking: "Цаг захиалга",
  auth: "Хэрэглэгчийн бүртгэл / нэвтрэлт",
  chatbot: "AI чатбот",
  ebarimt: "И-баримт холболт",
  admin: "Админ самбар, тайлан",
  i18n: "Олон хэл",
  notify: "Мэдэгдэл (имэйл, SMS)",
  api: "Бусад системтэй холболт (API)",
} as const;

/** Older brief forms used different wording for the same feature. */
const FEATURE_ALIASES: Record<string, string> = {
  "Админ самбар": FEATURE.admin,
  "Имэйл мэдэгдэл": FEATURE.notify,
  "Мэдэгдэл": FEATURE.notify,
  "QPay төлбөр": FEATURE.qpay,
  "Онлайн төлбөр": FEATURE.qpay,
};
const canon = (f: string) => FEATURE_ALIASES[f.trim()] ?? f.trim();

export const DEFAULT_RATES: EstimateRates = {
  services: {
    "Вэб хөгжүүлэлт": { base: 2_500_000, includes: [FEATURE.admin] },
    "E-commerce систем": {
      base: 5_500_000,
      includes: [FEATURE.qpay, FEATURE.orders, FEATURE.auth, FEATURE.admin, FEATURE.notify],
    },
    "AI чатбот": { base: 2_000_000, includes: [FEATURE.chatbot, FEATURE.admin] },
    "Бизнес автоматжуулалт": {
      base: 6_000_000,
      includes: [FEATURE.auth, FEATURE.admin, FEATURE.notify],
    },
    "Мобайл аппликейшн": {
      base: 12_000_000,
      includes: [FEATURE.auth, FEATURE.admin, FEATURE.notify],
    },
    "UI/UX дизайн": { base: 1_800_000, includes: [] },
    "Брэндинг": { base: 1_800_000, includes: [] },
    "Cloud дэд бүтэц": { base: 2_000_000, includes: [] },
    "Дижитал маркетинг": { base: 1_500_000, includes: [] },
  },
  defaultService: "Вэб хөгжүүлэлт",
  lightFeature: 400_000,
  heavyFeature: 1_000_000,
  heavyFeatures: [FEATURE.qpay, FEATURE.orders, FEATURE.booking, FEATURE.auth, FEATURE.ebarimt, FEATURE.api],
  extraPage: 250_000,
  pagesIncluded: 5,
  branding: 1_500_000,
  bundleDiscountPct: 20,
  spreadPct: 20,
  roundTo: 100_000,
};

/** Merge stored (possibly partial or stale) rates over the defaults. */
export function normalizeRates(raw: unknown): EstimateRates {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<EstimateRates>;
  const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : d);
  const services: Record<string, ServiceRate> = { ...DEFAULT_RATES.services };
  if (r.services && typeof r.services === "object") {
    for (const [name, s] of Object.entries(r.services)) {
      const prev = services[name];
      services[name] = {
        base: num(s?.base, prev?.base ?? 0),
        includes: Array.isArray(s?.includes) ? s.includes.filter((x) => typeof x === "string") : prev?.includes ?? [],
      };
    }
  }
  return {
    services,
    defaultService: typeof r.defaultService === "string" && services[r.defaultService] ? r.defaultService : DEFAULT_RATES.defaultService,
    lightFeature: num(r.lightFeature, DEFAULT_RATES.lightFeature),
    heavyFeature: num(r.heavyFeature, DEFAULT_RATES.heavyFeature),
    heavyFeatures: Array.isArray(r.heavyFeatures) ? r.heavyFeatures : DEFAULT_RATES.heavyFeatures,
    extraPage: num(r.extraPage, DEFAULT_RATES.extraPage),
    pagesIncluded: num(r.pagesIncluded, DEFAULT_RATES.pagesIncluded),
    branding: num(r.branding, DEFAULT_RATES.branding),
    bundleDiscountPct: Math.min(80, num(r.bundleDiscountPct, DEFAULT_RATES.bundleDiscountPct)),
    spreadPct: Math.min(60, num(r.spreadPct, DEFAULT_RATES.spreadPct)),
    roundTo: Math.max(1, num(r.roundTo, DEFAULT_RATES.roundTo)),
  };
}

type BriefLike = {
  services?: string[];
  pages?: string[];
  features?: string[];
  needsAuth?: boolean | null;
  hasLogo?: boolean | null;
  projectTypes?: string[];
};

export function estimateBrief(b: BriefLike, rates: EstimateRates = DEFAULT_RATES): Estimate {
  // Point values first; the range is applied at the end.
  const points: { label: string; value: number; note?: string }[] = [];

  // 1. Packages, largest first so the discount lands on the smaller ones.
  const chosen = (b.services ?? []).filter(Boolean);
  const names = chosen.length ? chosen : [rates.defaultService];
  const pkgs = names
    .map((n) => ({ name: n, rate: rates.services[n] ?? { base: rates.services[rates.defaultService]?.base ?? 0, includes: [] } }))
    .sort((a, b2) => b2.rate.base - a.rate.base);
  const included = new Set<string>();
  pkgs.forEach((p, i) => {
    p.rate.includes.forEach((f) => included.add(f));
    const discounted = i === 0 ? p.rate.base : p.rate.base * (1 - rates.bundleDiscountPct / 100);
    points.push({
      label: chosen.length ? p.name : `${p.name} (суурь)`,
      value: discounted,
      note: i > 0 && rates.bundleDiscountPct > 0 ? `багцын хөнгөлөлт −${rates.bundleDiscountPct}%` : undefined,
    });
  });

  // 2. Features outside the packages
  const features = new Set((b.features ?? []).map(canon));
  if (b.needsAuth === true) features.add(FEATURE.auth);
  const heavy = new Set(rates.heavyFeatures);
  const coveredByPkg: string[] = [];
  for (const f of features) {
    if (included.has(f)) {
      coveredByPkg.push(f);
      continue;
    }
    points.push({ label: f, value: heavy.has(f) ? rates.heavyFeature : rates.lightFeature });
  }

  // 3. Extra pages
  const extraPages = Math.max(0, (b.pages?.length ?? 0) - rates.pagesIncluded);
  if (extraPages > 0) points.push({ label: `Нэмэлт хуудас × ${extraPages}`, value: extraPages * rates.extraPage });

  // 4. Branding when there is no logo (and branding not already a package)
  if (b.hasLogo === false && !names.includes("Брэндинг")) points.push({ label: "Лого ба брэнд", value: rates.branding });

  const k = rates.spreadPct / 100;
  const round = (n: number) => Math.round(n / rates.roundTo) * rates.roundTo;
  const items: EstimateItem[] = points.map((p) => ({
    label: p.label,
    min: round(p.value * (1 - k)),
    max: round(p.value * (1 + k)),
    note: p.note,
  }));
  if (coveredByPkg.length) {
    items.push({ label: `Багцад багтсан: ${coveredByPkg.join(", ")}`, min: 0, max: 0, note: "нэмэлт төлбөргүй" });
  }
  const mid = points.reduce((s, p) => s + p.value, 0);
  return { min: round(mid * (1 - k)), max: round(mid * (1 + k)), mid: round(mid), items };
}

/* ---------------- Budget fit ---------------- */

export type BudgetFit = {
  status: "fits" | "tight" | "over" | "unknown";
  /** Customer's budget range in ₮, when we could read it */
  budget: { min: number; max: number | null } | null;
  message: string;
};

/** Reads the wizard's budget labels ("5 сая ₮ хүртэл", "5 - 15 сая ₮", "50 сая ₮-с дээш"). */
export function parseBudget(label: string | null | undefined): { min: number; max: number | null } | null {
  if (!label) return null;
  const nums = (label.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number.parseFloat(n.replace(",", ".")) * 1_000_000);
  if (!nums.length) return null;
  if (/хүртэл/i.test(label)) return { min: 0, max: nums[0] };
  if (/дээш/i.test(label)) return { min: nums[0], max: null };
  if (nums.length >= 2) return { min: nums[0], max: nums[1] };
  return { min: nums[0], max: nums[0] };
}

export function budgetFit(est: Estimate, budgetLabel: string | null | undefined): BudgetFit {
  const budget = parseBudget(budgetLabel);
  if (!budget) return { status: "unknown", budget: null, message: "Харилцагч төсвөө заагаагүй — уулзалтаар тодруулна." };
  if (budget.max == null || est.min <= budget.max * 0.9) {
    return { status: "fits", budget, message: "Үнэлгээ харилцагчийн төсөвт багтаж байна." };
  }
  if (est.min <= budget.max * 1.15) {
    return { status: "tight", budget, message: "Төсвийн дээд хязгаартай ойролцоо — хамрах хүрээг бага зэрэг шахаж болно." };
  }
  return {
    status: "over",
    budget,
    message: "Бүх хүсэлт төсвөөс давж байна — 1-р үе шатанд гол функцаа хийж, үлдсэнийг дараагийн шатанд шилжүүлэхийг санал болго.",
  };
}

/**
 * Phase-1 suggestion: keep the packages, then add the customer's features in
 * the order given until the budget's ceiling is reached. Returns null when
 * everything already fits or the budget is unknown/open-ended.
 */
export function phaseOnePlan(
  b: BriefLike,
  budgetLabel: string | null | undefined,
  rates: EstimateRates = DEFAULT_RATES
): { now: string[]; later: string[]; estimate: Estimate; baseOverBudget: boolean } | null {
  const budget = parseBudget(budgetLabel);
  if (!budget || budget.max == null) return null;
  const full = estimateBrief(b, rates);
  if (full.mid <= budget.max) return null;
  const base = estimateBrief({ ...b, features: [] }, rates);
  // Features the packages already include cost nothing — they always stay.
  const included = new Set(
    (b.services?.length ? b.services : [rates.defaultService]).flatMap((s) => rates.services[s]?.includes ?? [])
  );
  const now: string[] = [];
  const later: string[] = [];
  for (const f of b.features ?? []) {
    if (included.has(canon(f))) {
      now.push(f);
      continue;
    }
    const trial = estimateBrief({ ...b, features: [...now, f] }, rates);
    if (trial.mid <= budget.max) now.push(f);
    else later.push(f);
  }
  return {
    now,
    later,
    estimate: estimateBrief({ ...b, features: now }, rates),
    baseOverBudget: base.mid > budget.max,
  };
}

/** ₮ formatter: 12000000 → "12,000,000₮" */
export function formatMnt(n: number | null | undefined): string {
  if (n == null) return "—";
  return new Intl.NumberFormat("en-US").format(Math.round(n)) + "₮";
}
