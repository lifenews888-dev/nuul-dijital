import { getSiteSetting } from "../lib/settings";
import { embedOf } from "../lib/social-embed";

/**
 * Хажуугийн баганын сошиал суулгац.
 *
 * ӨРГӨН нь 340px — `.fcols`-ийн баганатай тэнцүү. Meta-гийн плагин
 * 180-500px хооронд л ажиллана, тиймээс энэ тоо санамсаргүй биш.
 *
 * `loading="lazy"`: iframe нь Meta-гийн JS-ийг бүтнээр чирч авчирдаг.
 * Нүүр хуудас нээхэд тэр ачааг төлөх шалтгаан алга — уншигч тэр хүртэл
 * гүйлгэж ирэхэд л ачаална. Гүйлгэж ирэхгүй бол огт ачаалахгүй.
 *
 * Тохируулаагүй, эсвэл хаяг буруу бол ЮУ Ч гарахгүй: хоосон хүрээ нь
 * эвдэрсэн мэт харагдана.
 */
const SIDE_WIDTH = 340;

export async function SocialEmbed() {
  const cfg = await getSiteSetting("social");
  const embed = embedOf(cfg, SIDE_WIDTH);
  if (!embed) return null;

  const title = cfg.title || "Биднийг дагаарай";

  return (
    <section className="semb">
      <h2 className="fh sm">
        <i />
        {title}
      </h2>
      <iframe
        src={embed.src}
        title={title}
        width={SIDE_WIDTH}
        height={embed.height}
        loading="lazy"
        scrolling="no"
        allow="encrypted-media; picture-in-picture; web-share"
        allowFullScreen
      />
    </section>
  );
}
