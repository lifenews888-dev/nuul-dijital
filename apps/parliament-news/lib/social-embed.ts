/**
 * Сошиал суулгацын ЦЭВЭР дүрмүүд.
 *
 * Энд гарах мөр нь `<iframe src>`-д ШУУД ордог. Тиймээс дүрэм ганц:
 * редакцын бичсэн хаягийг хэзээ ч шууд дамжуулахгүй — зөвхөн таних
 * домэйн дээрээс ӨӨРСДӨӨ хаяг угсарна. Эс бөгөөс тохиргооны талбарт
 * хүрэх эрхтэй хэн ч манай нүүрэн дээр дурын сайтыг суулгаж, уншигчийн
 * өмнө манай нэрээр ярих боломжтой болно.
 *
 * Аль платформ нь ЖИНХЭНЭ автомат урсгалтай вэ (2026-12-01-нд шалгасан):
 *
 * - Facebook — хуудасны timeline бүрэн ажиллана, токен хэрэггүй.
 * - YouTube — сувгийн «сүүлийн видео»-г `UU` плейлистээр татах заль нь
 *   YouTube-ийн талд үхсэн (Error 153). Зөвхөн СОНГОСОН видео эсвэл
 *   плейлист суулгана.
 * - Instagram, TikTok, X — профайлын суулгац байхгүй, зөвхөн ганц пост.
 * - Telegram — сувгийн урсгалын албан ёсны iframe байхгүй.
 */

export type EmbedKind = "off" | "facebook" | "youtube";

export type EmbedConfig = { kind: EmbedKind; url: string };

export type Embed = { src: string; height: number };

/** Meta-гийн баримтжуулсан хатуу хязгаар */
const FB_MIN_WIDTH = 180;
const FB_MAX_WIDTH = 500;

/** Урсгалаас 2-3 пост харагдахад хангалттай өндөр */
const FB_HEIGHT = 560;

const FB_HOSTS = new Set([
  "www.facebook.com",
  "facebook.com",
  "m.facebook.com",
  "web.facebook.com",
]);

const YT_HOSTS = new Set([
  "www.youtube.com",
  "youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtube-nocookie.com",
  "youtube-nocookie.com",
]);

/** Хэрэглэгчийн нэр болох боломжтой нүцгэн мөр (`//host` биш) */
const BARE_HANDLE = /^[A-Za-z0-9.\-_]{3,60}$/;

function parse(raw: string): URL | null {
  const s = raw.trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    /** `javascript:`, `data:` зэргийг эндээ таслана. */
    return u.protocol === "https:" || u.protocol === "http:" ? u : null;
  } catch {
    return null;
  }
}

/**
 * Facebook хуудасны урсгалын хаяг.
 *
 * Оролт нь бүтэн хаяг эсвэл нүцгэн хэрэглэгчийн нэр. Аль ч тохиолдолд
 * гаралт нь `facebook.com/plugins/page.php` — өөр домэйн гарах ЗАМ АЛГА.
 */
export function facebookSrc(raw: string, width: number): string | null {
  const s = raw.trim();
  if (!s) return null;

  let path: string | null = null;

  const u = parse(s);
  if (u) {
    if (!FB_HOSTS.has(u.hostname.toLowerCase())) return null;
    path = u.pathname;
  } else if (BARE_HANDLE.test(s)) {
    /** Нүцгэн нэр. `//evil.com` нь энэ хэвийг давахгүй — ташуу зураастай. */
    path = `/${s}`;
  }

  if (!path) return null;

  /** Сүүлийн ташуу зураас, хоосон зам нь хуудас заахгүй. */
  const clean = path.replace(/\/+$/, "");
  if (!clean || clean === "/") return null;

  const page = `https://www.facebook.com${clean}`;
  const w = Math.min(FB_MAX_WIDTH, Math.max(FB_MIN_WIDTH, Math.round(width)));

  const q = new URLSearchParams({
    href: page,
    tabs: "timeline",
    width: String(w),
    height: String(FB_HEIGHT),
    small_header: "false",
    adapt_container_width: "true",
    hide_cover: "false",
    show_facepile: "true",
  });

  return `https://www.facebook.com/plugins/page.php?${q.toString()}`;
}

const YT_VIDEO = /^[A-Za-z0-9_-]{11}$/;
/**
 * `UU` нь сувгийн «бүх байршуулалт» жагсаалт — YouTube үүнийг суулгацад
 * ТОГЛУУЛАХАА БОЛЬСОН (Error 153). Хүлээн авбал редакц хоосон
 * тоглуулагч тавьчихаад шалтгааныг нь олохгүй.
 */
const YT_LIST = /^(PL|OL|FL|RD)[A-Za-z0-9_-]{10,}$/;

/** Суваг заасан зам — тэндээс автомат урсгал ГАРГАХ БОЛОМЖГҮЙ. */
const YT_CHANNEL = /^\/(@|channel\/|c\/|user\/)/;

export function youtubeSrc(raw: string): string | null {
  const u = parse(raw);
  if (!u || !YT_HOSTS.has(u.hostname.toLowerCase())) return null;
  if (YT_CHANNEL.test(u.pathname)) return null;

  const base = "https://www.youtube-nocookie.com/embed";

  /** `youtu.be/<id>` ба `/embed/<id>` — ID нь замд. */
  const seg = u.pathname.split("/").filter(Boolean);
  const fromPath = u.hostname.endsWith("youtu.be") ? seg[0] : seg[0] === "embed" ? seg[1] : null;

  const v = u.searchParams.get("v") ?? fromPath;
  if (v && YT_VIDEO.test(v)) return `${base}/${v}`;

  const list = u.searchParams.get("list");
  if (list && YT_LIST.test(list)) return `${base}/videoseries?list=${list}`;

  return null;
}

export function embedOf(cfg: EmbedConfig, width: number): Embed | null {
  if (cfg.kind === "off") return null;

  if (cfg.kind === "facebook") {
    const src = facebookSrc(cfg.url, width);
    return src ? { src, height: FB_HEIGHT } : null;
  }

  const src = youtubeSrc(cfg.url);
  /** 16:9 — тоглуулагчид хар зурвас үүсгэхгүй цорын ганц харьцаа. */
  return src ? { src, height: Math.round((width * 9) / 16) } : null;
}
