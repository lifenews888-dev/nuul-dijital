import { canCreate, canEditSettings, type Actor } from "./permissions";

/**
 * Студийн хажуугийн цэс — admin.html-ийн `.nv` товчнууд, эрхээр нь.
 *
 * `admin.html` нь `$('newBtn').hidden = !canNew()` ба
 * `$('navSet').hidden = !is('super','chief','live')` гэж товчийг нуудаг.
 * Энд мөн тэр дүрэм, гэхдээ эрхийн шийдвэр нь `lib/permissions.ts`-д —
 * хоёр газар хуулбарлавал тэд салж, цэс нь сервер зөвшөөрөхгүй хуудсыг
 * үзүүлж эхэлнэ.
 */
export type NavItem = { href: string; label: string };

export function navFor(actor: Actor): NavItem[] {
  /**
   * Самбар ба жагсаалтыг ҮҮРЭГ БҮР харна — шинжээч ч, оператор ч.
   * Самбар нь нэвтэрмэгц буух хуудас тул эхэнд.
   */
  const items: NavItem[] = [
    { href: "/studio", label: "Самбар" },
    { href: "/studio/news", label: "Мэдээнүүд" },
  ];

  if (canCreate(actor)) {
    items.push({ href: "/studio/news/new", label: "Шинэ мэдээ" });
    /*
     * Богино зам: видео эсвэл хэдэн догол мөр. Бүтэн редактор нь арван
     * хэсэгтэй тул яаралтай мэдээ гаргах хүнд тэр нь саад болдог.
     */
    items.push({ href: "/studio/news/quick", label: "Хурдан нийтлэл" });
  }

  /** Сэтгэгдэл нь хянагчаас дээш — admin.html-ийн `v-cm` */
  if (["SUPER", "CHIEF", "REVIEWER"].includes(actor.role)) {
    items.push({ href: "/studio/comments", label: "Сэтгэгдэл" });
  }

  /** Медиа санг гишүүн бүр харна — юу байршуулснаа мэдэх нь энгийн зүйл */
  items.push({ href: "/studio/media", label: "Медиа сан" });

  if (canEditSettings(actor)) {
    /*
     * Ирцийн бүртгэл нь тохиргооны ӨМНӨ: өдөр тутмын ажил нь
     * тохиргоо засахаас олон дахин олон удаа тохиолдоно.
     */
    items.push({ href: "/studio/attendance", label: "Ирцийн бүртгэл" });
    items.push({ href: "/studio/settings", label: "Сайтын тохиргоо" });
  }

  /** Багийн жагсаалтыг бүгд харна, засах нь зөвхөн супер админд */
  items.push({ href: "/studio/users", label: "Баг ба эрх" });

  /**
   * Өөрийн бүртгэл — ҮҮРГЭЭС ҮЛ ХАМААРАН. Нууц үг солих цорын ганц зам
   * нь энэ тул эрхээр хаавал хүн системээсээ гарах аргагүй болно.
   */
  items.push({ href: "/studio/account", label: "Миний бүртгэл" });

  return items;
}
