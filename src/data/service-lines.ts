/**
 * How Nuul Digital's services are grouped and what powers them.
 *
 * Four lines instead of a flat list of nine, each with the platforms we
 * actually work with (connected through MCP or used every day). A service
 * belongs to one line by its slug; unknown slugs (added later in the admin)
 * fall into "web". Starting prices are the ranges the team already quotes —
 * a price set on the service in the admin always wins.
 *
 * Platforms are "used/connected", never "partner", until a partnership is
 * signed — see PLATFORMS[].status.
 */

export type LineId = "studio" | "web" | "ai" | "infra";

export type ServiceLine = {
  id: LineId;
  title: string;
  tagline: string;
  /** Short promise shown under the line title. */
  promise: string;
};

export const SERVICE_LINES: ServiceLine[] = [
  {
    id: "web",
    title: "Вэб ба апп",
    tagline: "Сайт, онлайн дэлгүүр, мобайл апп",
    promise: "Орчин үеийн загвар, хурдан хөгжүүлэлт, QPay ба И-баримттай.",
  },
  {
    id: "ai",
    title: "AI агент ба автоматжуулалт",
    tagline: "Чатбот, урсгал, интеграц",
    promise: "Давтагдах ажлыг AI-д даатгаж, багаа үнэ цэнтэй ажилд төвлөрүүлнэ.",
  },
  {
    id: "studio",
    title: "Дизайн ба AI студи",
    tagline: "Брэнд, UI/UX, видео, зураг, контент",
    promise: "Брэнд видео, бүтээгдэхүүний зураг, дизайныг AI-аар хурдан, нэг хэв маягаар.",
  },
  {
    id: "infra",
    title: "Дэд бүтэц ба лиценз",
    tagline: "Cloud, хостинг, албан ёсны лиценз",
    promise: "Найдвартай cloud, албан ёсны лиценз — нэхэмжлэх, И-баримттай.",
  },
];

export type PlatformId =
  | "nextjs" | "figma" | "motionsites" | "vercel" | "railway" | "supabase" | "neon"
  | "qpay" | "ebarimt" | "react-native" | "claude" | "yria" | "google" | "notion" | "slack"
  | "magnific" | "higgsfield" | "adobe" | "canva" | "meta" | "microsoft";

export type Platform = {
  id: PlatformId;
  name: string;
  /** partner = signed agreement; connected = we drive it through MCP/API; used = daily tool. */
  status: "partner" | "connected" | "used";
  /** What we do with it, in one line. */
  use: string;
};

export const PLATFORMS: Record<PlatformId, Platform> = {
  nextjs: { id: "nextjs", name: "Next.js", status: "used", use: "Хурдан, хайлтад сайн вэб сайт, вэб систем бүтээх үндсэн технологи." },
  figma: { id: "figma", name: "Figma", status: "connected", use: "Дизайн, прототип; кодоос дизайн, дизайнаас код руу шууд холбогдоно." },
  motionsites: { id: "motionsites", name: "MotionSites", status: "connected", use: "Орчин үеийн вэб загвар, хөдөлгөөнт дэвсгэрийн сан — нүүр хуудсыг хоногт." },
  vercel: { id: "vercel", name: "Vercel", status: "used", use: "Вэб сайтыг дэлхийн сүлжээгээр хурдан, найдвартай байршуулах." },
  railway: { id: "railway", name: "Railway", status: "connected", use: "Сервер, мэдээллийн сан, ажлын урсгалыг cloud-д ажиллуулах." },
  supabase: { id: "supabase", name: "Supabase", status: "connected", use: "Мэдээллийн сан, нэвтрэлт, файл хадгалалт — апп, системийн ар тал." },
  neon: { id: "neon", name: "Neon", status: "used", use: "Postgres мэдээллийн сан — манай системүүдийн өгөгдөл." },
  qpay: { id: "qpay", name: "QPay", status: "used", use: "Монгол банкны карт, аппаар онлайн төлбөр." },
  ebarimt: { id: "ebarimt", name: "И-баримт", status: "used", use: "Төлбөр бүрт И-баримт автоматаар." },
  "react-native": { id: "react-native", name: "React Native", status: "used", use: "iOS, Android апп нэг кодоор." },
  claude: { id: "claude", name: "Claude", status: "used", use: "AI туслах, агент, баримт боловсруулалт, автоматжуулалтын тархи." },
  yria: { id: "yria", name: "Яриа", status: "used", use: "Манай өөрийн монгол AI чатбот платформ." },
  google: { id: "google", name: "Google Workspace", status: "connected", use: "Имэйл, хүснэгт, баримт, хуанлийг автоматжуулалтад холбох." },
  notion: { id: "notion", name: "Notion", status: "connected", use: "Мэдлэгийн сан, төсөл, ажлын бүртгэл." },
  slack: { id: "slack", name: "Slack", status: "connected", use: "Багийн мэдэгдэл, AI агентын ажлын суваг." },
  magnific: { id: "magnific", name: "Magnific", status: "connected", use: "AI зураг, видео, томруулалт — брэнд, бүтээгдэхүүний визуал." },
  higgsfield: { id: "higgsfield", name: "Higgsfield", status: "connected", use: "AI видео, сурталчилгаа, богино контент." },
  adobe: { id: "adobe", name: "Adobe", status: "connected", use: "Мэргэжлийн дизайн, PDF, зураг боловсруулалт." },
  canva: { id: "canva", name: "Canva", status: "connected", use: "Хурдан загвар, сошиал контент; харилцагч өөрөө засах боломжтой." },
  meta: { id: "meta", name: "Meta (Facebook/Instagram)", status: "used", use: "Facebook, Instagram — сурталчилгаа, Messenger чатбот." },
  microsoft: { id: "microsoft", name: "Microsoft", status: "partner", use: "Албан ёсны лиценз, Microsoft 365 — дистрибьютор МОНТ-оор (CSP)." },
};

export type ServiceMeta = {
  line: LineId;
  platforms: PlatformId[];
  /** Starting price in ₮ when no admin price is set (the range the team quotes). */
  fromMnt?: number;
};

export const SERVICE_META: Record<string, ServiceMeta> = {
  "web-development": { line: "web", platforms: ["nextjs", "figma", "motionsites", "vercel"], fromMnt: 3_000_000 },
  ecommerce: { line: "web", platforms: ["nextjs", "qpay", "ebarimt", "supabase"], fromMnt: 6_000_000 },
  "mobile-apps": { line: "web", platforms: ["react-native", "figma", "supabase"], fromMnt: 10_000_000 },
  "ai-chatbots": { line: "ai", platforms: ["claude", "yria", "meta"], fromMnt: 4_000_000 },
  automation: { line: "ai", platforms: ["claude", "google", "notion", "slack"] },
  "ui-ux-design": { line: "studio", platforms: ["figma", "adobe", "magnific"] },
  branding: { line: "studio", platforms: ["adobe", "magnific", "higgsfield", "canva"] },
  "digital-marketing": { line: "studio", platforms: ["higgsfield", "magnific", "canva", "meta"] },
  "cloud-infrastructure": { line: "infra", platforms: ["vercel", "railway", "neon", "microsoft"] },
};

export function serviceMeta(slug: string): ServiceMeta {
  return SERVICE_META[slug] ?? { line: "web", platforms: [] };
}

export const lineOf = (id: LineId) => SERVICE_LINES.find((l) => l.id === id)!;

/** Services grouped by line, lines in SERVICE_LINES order, empty lines dropped. */
export function groupByLine<T extends { slug: string }>(items: T[]): { line: ServiceLine; items: T[] }[] {
  return SERVICE_LINES.map((line) => ({ line, items: items.filter((s) => serviceMeta(s.slug).line === line.id) })).filter(
    (g) => g.items.length
  );
}
