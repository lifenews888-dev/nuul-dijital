import type { LineId, PlatformId } from "@/data/service-lines";

/**
 * Fixed-price packages: small, well-defined jobs a buyer can order without a
 * brief. Prices are set from our real production cost (AI credits + hours)
 * plus margin — revisit when costs change. A package must deliver what it
 * lists and nothing vaguer; larger work goes to a quote.
 */
export type ServicePackage = {
  slug: string;
  line: LineId;
  title: string;
  /** One line: the outcome. */
  pitch: string;
  priceMnt: number;
  /** Working days from the brief and materials. */
  days: number;
  includes: string[];
  platforms: PlatformId[];
  /** Our own work shown as the example. */
  demo?: { video?: string; image: string };
};

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    slug: "brand-intro",
    line: "studio",
    title: "Брэнд интро видео",
    pitch: "Логоны 10 секундын кино: сошиал, танилцуулга, үзэсгэлэнд.",
    priceMnt: 690_000,
    days: 3,
    includes: ["10 секунд, 1080p", "Лого + уриа анимаци", "AI-аар бүтээсэн дэвсгэр орчин", "2 удаа засвар", "MP4 + босоо (9:16) хувилбар"],
    platforms: ["magnific", "higgsfield"],
    demo: { video: "/media/brand-intro-720.mp4", image: "/media/brand-intro.webp" },
  },
  {
    slug: "product-visuals",
    line: "studio",
    title: "Бүтээгдэхүүний зураг",
    pitch: "Бүтээгдэхүүнээ нэг хэв маягтай, студийн чанартай 10 зургаар.",
    priceMnt: 390_000,
    days: 2,
    includes: ["10 зураг (4:3 ба 1:1)", "Нэг хэв маяг, брэндийн өнгөөр", "Вэб, сошиалд бэлэн хэмжээ", "1 удаа засвар"],
    platforms: ["magnific", "adobe"],
    demo: { image: "/media/services/ecommerce.webp" },
  },
  {
    slug: "social-month",
    line: "studio",
    title: "Сошиал контент — сар",
    pitch: "Сарын турш тогтмол, нэг хэв маягтай пост ба богино видео.",
    priceMnt: 1_490_000,
    days: 30,
    includes: ["12 зурган пост + текст", "4 богино видео (9:16)", "Контентын төлөвлөгөө", "Сарын тайлан"],
    platforms: ["higgsfield", "magnific", "canva", "meta"],
    demo: { image: "/media/services/digital-marketing.webp" },
  },
  {
    slug: "landing-72h",
    line: "web",
    title: "Нүүр хуудас 72 цагт",
    pitch: "Нэг бүтээгдэхүүн, үйлчилгээнд зориулсан хурдан, орчин үеийн нүүр хуудас.",
    priceMnt: 1_900_000,
    days: 3,
    includes: ["Нэг хуудас, 6–8 хэсэг", "Видео эсвэл хөдөлгөөнт hero", "Хүсэлт авах форм", "Утас, компьютерт тохирсон", "1 жил хостинг"],
    platforms: ["motionsites", "nextjs", "vercel"],
    demo: { image: "/media/hero-dark.webp" },
  },
  {
    slug: "chatbot-start",
    line: "ai",
    title: "AI чатбот — эхлэл",
    pitch: "Байгууллагынхаа мэдээллээр монголоор хариулдаг чатбот вэб ба Messenger-т.",
    priceMnt: 990_000,
    days: 7,
    includes: ["Мэдлэгийн сан (50 хүртэл асуулт-хариулт)", "Вэб + Facebook Messenger", "Хүсэлт, утас хураах", "1 сарын тохируулга"],
    platforms: ["yria", "claude", "meta"],
    demo: { image: "/media/services/ai-chatbots.webp" },
  },
];
