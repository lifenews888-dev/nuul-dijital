import Link from "next/link";
import { parseRich, type Block, type Span } from "../../lib/rich-text";
import { chaptersOf, type Chapter } from "../../lib/scenes";
import { optimizedSrc, optimizedSrcSet } from "../../lib/optimized-src";
import { ArticleChart } from "../charts/article-chart";
import { parseEmbed } from "../../lib/embeds";
import { mnNumericDate, readMinutes } from "../../lib/format";
import { coverUrl } from "../../lib/cover-input";
import { isVideoUrl } from "../../lib/video-url";
import type { PostFull } from "../../lib/posts";

/**
 * ОНЦГОЙ НИЙТЛЭЛ — бүтэн дэлгэцийн longform.
 *
 * Хэзээ хэрэглэх: нэг хүний хувь заяа, нэг компанийн уналт, нэг хуулийн
 * хоёр жилийн тэмцэл — өдөр тутмын мэдээ БИШ, уншигчийг сууж уншуулах
 * ёстой бичвэр. Редактор нийтлэл тус бүр дээр асаана (`immersive`).
 *
 * БҮТЭЦ: дэлгэц дүүрэн гарчиг, дараа нь бүлгүүд. Бүлэг бүр нь нэг гэрэл
 * зураг ба түүн дээр уншигдах догол мөрүүд (`lib/scenes.ts` хуваана).
 *
 * ЯАГААД JAVASCRIPT БАЙХГҮЙ ВЭ: «зураг зогсож, текст урсах» нөлөөг
 * `position: sticky` нь өөрөө хийнэ. Гүйлгэлтийн эвент сонсдог код нь
 * утсан дээр чичирдэг, уншигчийн «хөдөлгөөн багасгах» сонголтыг
 * хүндэтгэхгүй, мөн JS ачаалагдах хүртэл хуудас хоосон байна. Серверийн
 * бүрэлдэхүүн хэвээр байх нь хайлтын системд ч, уншигчид ч дээр.
 *
 * `background-attachment: fixed` ХЭРЭГЛЭХГҮЙ: iOS Safari дээр ажилладаггүй
 * бөгөөд Монголын уншигчдын дийлэнх нь утсаар уншина.
 */

function Spans({ spans }: { spans: Span[] }) {
  return (
    <>
      {spans.map((s, i) => {
        if (s.href) {
          return (
            <a key={i} href={s.href} target="_blank" rel="noopener nofollow">
              {s.text}
            </a>
          );
        }
        if (s.bold) return <b key={i}>{s.text}</b>;
        if (s.italic) return <i key={i}>{s.text}</i>;
        return <span key={i}>{s.text}</span>;
      })}
    </>
  );
}

/** Бүлгийн доторх блок. Зураг, шигтгээ нь багананд, дэвсгэр дээр гарна. */
function One({ block }: { block: Block }) {
  switch (block.kind) {
    case "h3":
      return (
        <h2 className="imx-h">
          <Spans spans={block.spans} />
        </h2>
      );
    case "quote":
      return (
        <blockquote className="imx-q">
          <Spans spans={block.spans} />
        </blockquote>
      );
    case "pull":
      return (
        <blockquote className="imx-pq">
          <Spans spans={block.spans} />
        </blockquote>
      );
    case "list":
      return (
        <ul className="imx-ul">
          {block.items.map((item, i) => (
            <li key={i}>
              <Spans spans={item} />
            </li>
          ))}
        </ul>
      );
    case "img":
      return (
        <figure className="imx-fig">
          <img
            src={optimizedSrc(block.url, 1080) ?? block.url}
            srcSet={optimizedSrcSet(block.url, 1080) ?? undefined}
            alt={block.caption ?? ""}
            loading="lazy"
          />
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      );
    case "chart":
      return <ArticleChart chart={block.chart} title={block.title} data={block.data} />;
    case "embed": {
      const e = parseEmbed(block.url);
      if (!e) {
        return (
          <p>
            <a href={block.url} target="_blank" rel="noopener nofollow">
              {block.url}
            </a>
          </p>
        );
      }
      return (
        <div className="imx-emb" style={{ aspectRatio: e.ratio }}>
          <iframe
            src={e.src}
            title={`${e.host} шигтгээ`}
            loading="lazy"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
          />
        </div>
      );
    }
    /* Дэвсгэр нь ЭНД хүрэхгүй — `chaptersOf` түүнийг бүлэг болгож авсан. */
    case "scene":
      return null;
    default:
      return (
        <p>
          <Spans spans={block.spans} />
        </p>
      );
  }
}

/**
 * Дэвсгэр зураг.
 *
 * `sticky` нь бүлгийн дотор зогсоно: уншигч бүлгийг гүйлгэж дуусахад
 * дараагийн бүлгийн зураг нь түүнийг дээрээс даран ирнэ.
 *
 * Өргөн нь 1920 — бүтэн дэлгэцийн зураг тул багананы 820-аас их. Том
 * дэлгэцэд 2048 ч боломжтой ч нөгөө талд файлын хэмжээ хоёр дахин
 * нэмэгдэнэ; 1920 нь зөв наймаа (`lib/optimized-src.ts`).
 */
function Backdrop({ url, caption }: { url: string; caption: string | null }) {
  /*
   * ВИДЕО ДЭВСГЭР. Чимээгүй, давтагдах, автоматаар эхэлнэ — зураг шиг
   * ажиллана, тоглуулагчийн товчгүй. `playsInline` байхгүй бол iOS нь
   * видеог бүтэн дэлгэц рүү өөрөө шиднэ.
   *
   * `preload="metadata"`: эхний хүрээг татахад хангалттай. Бүтнээр нь
   * урьдчилж татвал гурван дэвсгэртэй нийтлэл нь утасны багцыг иднэ.
   */
  if (isVideoUrl(url)) {
    return (
      <div className="imx-bg" aria-hidden="true">
        <video src={url} autoPlay muted loop playsInline preload="metadata" />
      </div>
    );
  }

  return (
    <div className="imx-bg" aria-hidden={caption ? undefined : "true"}>
      <img
        src={optimizedSrc(url, 1920) ?? url}
        srcSet={optimizedSrcSet(url, 1920) ?? undefined}
        alt={caption ?? ""}
        loading="lazy"
      />
    </div>
  );
}

function ChapterBlock({ chapter }: { chapter: Chapter }) {
  /* Зураггүй бүлэг — цаасан дэвсгэр дээрх жирийн хэсэг (удиртгал гэх мэт). */
  if (!chapter.url) {
    return (
      <section className="imx-plain">
        <div className="imx-col">
          {chapter.blocks.map((b, i) => (
            <One key={i} block={b} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="imx-ch">
      <Backdrop url={chapter.url} caption={chapter.caption} />
      <div className="imx-over">
        <div className="imx-col">
          {chapter.blocks.map((b, i) => (
            <One key={i} block={b} />
          ))}
          {chapter.caption ? <p className="imx-cap">{chapter.caption}</p> : null}
        </div>
      </div>
    </section>
  );
}

export function Immersive({
  post,
  revised,
  children,
}: {
  post: PostFull;
  revised: Date | null;
  /** Төгсгөлийн хэсэг — хуваалцах, дараагийн мэдээ, сэтгэгдэл. */
  children: React.ReactNode;
}) {
  const chapters = chaptersOf(parseRich(post.body));
  const hero = post.imageUrl ?? coverUrl(post.slug);

  return (
    <article className="imx">
      {/*
        ТОЛГОЙ ДЭЛГЭЦ. `100svh` нь утасны хаягийн мөрийг тооцдог — `100vh`
        бол гарчиг нь мөрний доор хоцорч, уншигч эхний секундэд гарчгийг
        бүтнээр харахгүй.
      */}
      <header className="imx-hero">
        <Backdrop url={hero} caption={null} />
        <div className="imx-hero-in">
          <nav className="imx-crumbs" aria-label="Чиглүүлэгч">
            <Link href="/">Нүүр</Link>
            {post.categorySlug ? (
              <>
                <span aria-hidden="true">›</span>
                <Link href={`/c/${post.categorySlug}`}>{post.categoryName.toUpperCase()}</Link>
              </>
            ) : null}
          </nav>

          {post.kicker ? <p className="imx-kick">{post.kicker}</p> : null}
          <h1 className="imx-t1">{post.title}</h1>
          {post.lead ? <p className="imx-lede">{post.lead}</p> : null}

          <p className="imx-meta">
            {mnNumericDate(post.date)}
            {post.reporter ? ` / ${post.reporter}` : ""} / {readMinutes(post.body)} мин унших
            {revised ? (
              <>
                {" / "}
                <time dateTime={revised.toISOString()}>
                  Шинэчлэгдсэн {mnNumericDate(revised)}
                </time>
              </>
            ) : null}
          </p>
        </div>

        <span className="imx-cue" aria-hidden="true" />
      </header>

      {chapters.map((c, i) => (
        <ChapterBlock key={i} chapter={c} />
      ))}

      <footer className="imx-end">
        <div className="imx-col">{children}</div>
      </footer>
    </article>
  );
}
