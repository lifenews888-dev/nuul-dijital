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
};

export const PLATFORMS: Record<PlatformId, Platform> = {
  nextjs: { id: "nextjs", name: "Next.js", status: "used" },
  figma: { id: "figma", name: "Figma", status: "connected" },
  motionsites: { id: "motionsites", name: "MotionSites", status: "connected" },
  vercel: { id: "vercel", name: "Vercel", status: "used" },
  railway: { id: "railway", name: "Railway", status: "connected" },
  supabase: { id: "supabase", name: "Supabase", status: "connected" },
  neon: { id: "neon", name: "Neon", status: "used" },
  qpay: { id: "qpay", name: "QPay", status: "used" },
  ebarimt: { id: "ebarimt", name: "И-баримт", status: "used" },
  "react-native": { id: "react-native", name: "React Native", status: "used" },
  claude: { id: "claude", name: "Claude", status: "used" },
  yria: { id: "yria", name: "Яриа", status: "used" },
  google: { id: "google", name: "Google Workspace", status: "connected" },
  notion: { id: "notion", name: "Notion", status: "connected" },
  slack: { id: "slack", name: "Slack", status: "connected" },
  magnific: { id: "magnific", name: "Magnific", status: "connected" },
  higgsfield: { id: "higgsfield", name: "Higgsfield", status: "connected" },
  adobe: { id: "adobe", name: "Adobe", status: "connected" },
  canva: { id: "canva", name: "Canva", status: "connected" },
  meta: { id: "meta", name: "Meta (Facebook/Instagram)", status: "used" },
  microsoft: { id: "microsoft", name: "Microsoft", status: "partner" },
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
