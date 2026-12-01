import { homeData } from "../../lib/home-data";
import { siteInfo } from "../../lib/info-data";
import { banners } from "../../lib/banner-data";
import { getSiteSetting } from "../../lib/settings";
import { shelfBooks } from "../../components/shelf-model";
import { buildTimeline } from "../../lib/timeline-scale";
import { Hero } from "../../components/hero/hero";
import { Shelf3D } from "../../components/hero/shelf3d";
import { Timeline } from "../../components/hero/timeline";
import { Ticker } from "../../components/hero/ticker";
import { WidgetAttendance } from "../../components/hero/widget-attendance";
import { WidgetAgenda } from "../../components/hero/widget-agenda";
import { StoriesRail } from "../../components/hero/stories-rail";
import { HeroFooter } from "../../components/hero/hero-footer";
import { HomeFeed } from "../../components/home-feed";

export const revalidate = 300;

export default async function HomePage() {
  // Нүүрний бүх өгөгдөл НЭГ уншилтаар — виджет бүр өөрөө санд очихгүй
  const [data, info, ads, foot, hero] = await Promise.all([
    homeData(),
    siteInfo(),
    banners("home"),
    getSiteSetting("footer"),
    getSiteSetting("hero"),
  ]);
  const { latest, stories, live, agenda, ticker } = data;

  if (latest.length === 0) {
    return (
      <div className="mx-auto max-w-page px-4 py-20 text-center">
        <h1 className="font-head text-2xl font-extrabold">Мэдээ хараахан алга</h1>
        <p className="mt-2 text-muted">
          Редакцын хэсгээс мэдээ нийтэлмэгц энд харагдана.
        </p>
      </div>
    );
  }

  // Хуулийн шатыг slug-аар — гарчгийн блокийн «Баталсан» тэмдэг
  const stages = Object.fromEntries(data.bills.map((b) => [b.slug, b.stage]));
  /*
   * Шугам ба тавиурын цэг нь ИЖИЛ хуваарьтай байх ёстой: цэг нь шугам
   * дээгүүр гүйж мэдээг дагадаг тул хоёр нь зөрвөл цэг худал байрлана.
   * Тиймээс хуваарийг нэг удаа бодоод хоёуланд нь өгнө.
   *
   * `publishedAt` нь бүтэн цаг хугацаа; `date` нь зөвхөн огноо тул
   * цагийн хуваарьт бүх мэдээ шөнө дунд дээр овоорно.
   */
  const tl = buildTimeline(
    latest.map((p) => p.publishedAt),
    hero.tl,
  );
  const books = shelfBooks(latest, stages, tl.events);

  return (
    <>
      {/* Artifact-ийн hero дүр зураг, дотор нь 3D номын тавиур */}
      <Hero live={live}>
        <Ticker posts={latest} ads={ticker} on={live?.tickerOn ?? false} info={info} />
        <StoriesRail stories={stories} />
        <WidgetAttendance live={live} />
        <WidgetAgenda agenda={agenda} />

        <Shelf3D books={books} />
        <Timeline model={tl} />
        <HeroFooter />
      </Hero>

      {/*
        Hero-гийн давхаргууд бүгд fixed тул өндөр эзэлдэггүй. Урсгал нь
        өөрөө `.feed { margin-top: 100svh }`-ээр нэг бүтэн дэлгэцийн доороос
        эхэлнэ. `main`-ийн 76px-ийг энд хасахгүй — `.feed` нь өөрөө `main`.
      */}
      <HomeFeed data={data} ads={ads} salesEmail={foot.sales} />
    </>
  );
}
