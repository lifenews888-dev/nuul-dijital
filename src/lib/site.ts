export const siteConfig = {
  name: "Nuul Digital",
  shortName: "Nuul",
  // Registered legal entity, shown in the footer so partners (Adobe, Microsoft) can verify the business.
  legalName: "Нүүл Дижитал ХХК (Nuul Digital LLC)",
  registrationNumber: "7282729",
  // Tagline (MN): "We build Mongolia's digital future"
  tagline: "Монгол бизнесийн технологийн түнш",
  description:
    "Nuul Digital — вэбсайт, вэб систем хөгжүүлж, Microsoft, Adobe, Autodesk, Kaspersky зэрэг албан ёсны программ хангамжийн лицензийг нэхэмжлэх, И-баримттай нийлүүлдэг Монголын технологийн компани.",
  url: process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://nuul.digital",
  ogImage: "/og.png",
  locale: "mn_MN",
  email: "hello@nuul.digital",
  phone: "+976 8080 1677",
  address: "Чингэлтэй дүүрэг, 6-р хороо, Лааганы гудамж, Логос төв, 7 давхар, 701 тоот, Улаанбаатар",
  // Footer social profiles are edited in /admin/settings (see lib/brand-settings).
  social: {
    facebook: "https://facebook.com/nuul.digital",
  } as Record<string, string>,
};

/** A plain link inside a nav group. `key` resolves under the `nav` namespace. */
export type NavLeaf = { key: string; href: string };

export type NavGroup = {
  /** Translation key under `nav` for the trigger label. */
  key: string;
  /** Overview page for the group, linked from the panel footer. */
  href?: string;
  /**
   * Rich panels build their cards from the matching data module, so titles and
   * icons stay in one place; groups without a panel render `links` as a list.
   */
  panel?: "services" | "products";
  links?: NavLeaf[];
  /** Path prefixes that mark this group as the active one. */
  match: string[];
};

/**
 * Top-level navigation.
 *
 * Twelve flat links overflowed the bar and gave every page the same weight, so
 * the tree is grouped into four triggers that open a panel. The logo is the
 * link home, which is why there is no separate "Нүүр" entry.
 */
export const navGroups: NavGroup[] = [
  {
    key: "services",
    href: "/services",
    panel: "services",
    match: ["/services"],
  },
  {
    key: "products",
    panel: "products",
    match: ["/domains", "/hosting", "/business-email", "/ssl", "/software", "/orders"],
  },
  {
    key: "work",
    links: [
      { key: "portfolio", href: "/portfolio" },
      { key: "caseStudies", href: "/case-studies" },
      { key: "industries", href: "/industries" },
    ],
    match: ["/portfolio", "/case-studies", "/industries"],
  },
  {
    key: "company",
    links: [
      { key: "about", href: "/about" },
      { key: "blog", href: "/blog" },
      { key: "contact", href: "/contact" },
    ],
    // /careers still exists; it returns to the menu once there is a job to fill.
    match: ["/about", "/blog", "/careers", "/contact"],
  },
];

export const footerNav = [
  {
    title: "Компани",
    links: [
      { label: "Бидний тухай", href: "/about" },
      { label: "Блог", href: "/blog" },
      { label: "Холбоо барих", href: "/contact" },
    ],
  },
  {
    title: "Үйлчилгээ",
    links: [
      { label: "Вэбсайт хөгжүүлэлт", href: "/services/web-development" },
      { label: "Онлайн дэлгүүр", href: "/services/ecommerce" },
      { label: "AI чатбот", href: "/services/ai-chatbots" },
      { label: "Бизнесийн автоматжуулалт", href: "/services/automation" },
      { label: "Бүх үйлчилгээ", href: "/services" },
      { label: "Технологийн платформууд", href: "/platforms" },
    ],
  },
  {
    title: "Бүтээгдэхүүн",
    links: [
      { label: "Программ хангамжийн лиценз", href: "/software" },
      { label: "Лицензийн үнийн жагсаалт", href: "/software/pricing" },
      { label: "Домэйн хайх", href: "/domains" },
      { label: "Вэб хостинг (удахгүй)", href: "/hosting" },
      { label: "Бизнес имэйл (удахгүй)", href: "/business-email" },
      { label: "Захиалга харах", href: "/orders/lookup" },
    ],
  },
  {
    title: "Нөөц",
    links: [
      { label: "Төслийн бриф / Үнийн санал", href: "/quote" },
      { label: "Портфолио", href: "/portfolio" },
      { label: "Кейс судалгаа", href: "/case-studies" },
      { label: "Нууцлалын бодлого", href: "/legal/privacy" },
    ],
  },
];

export type SiteConfig = typeof siteConfig;
