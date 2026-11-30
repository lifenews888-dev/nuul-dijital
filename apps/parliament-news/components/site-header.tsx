import Link from "next/link";
import { headerSetting } from "../lib/header-setting";
import { menuCategories } from "../lib/posts";
import { headerModel } from "./site-chrome";
import { ThemeButton } from "./theme-button";

/**
 * Сайтын толгой — artifact-ийн `header.top`-ийн бүтэц, ангиллын нэрс.
 *
 * Markup нь artifact-ийнх, ӨГӨГДӨЛ нь өгөгдлийн сангаас: цэсний ангиллууд,
 * уриа, логоны хэмжээ бүгд `headerModel()`-ээр дамжина. `site-chrome.ts`-ийн
 * загвар өөрчлөгдөөгүй тул түүний 11 тест хэвээр ногоон.
 *
 * `#thm` нь өөрийн client компонент; `#burger` нь энд серверийн товч
 * хэвээр бөгөөд `SiteMenu` (layout-д) түүнд сонсогч залгана — толгойг
 * client болгохгүйн тулд.
 */
export async function SiteHeader() {
  const [setting, categories] = await Promise.all([
    headerSetting(),
    menuCategories(),
  ]);
  const model = headerModel(setting, categories);

  return (
    <header className="top">
      {/*
        ЛОГОНЫ ӨМНӨХ ЦЭС. Зөвхөн «хоёр талд» горимд дүүрнэ (`navGroups`).
        Бусад үед хоосон тул DOM-д ч гарахгүй — артефактын толгой хэвээр.
      */}
      {model.navLead.length > 0 ? (
        <nav className="navl lbl" aria-label="Ангилал">
          {model.navLead.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}

      <Link className="brand lbl" href="/" aria-label="Parliament News нүүр">
        <img className="logo d" src={model.logoLight} alt="Parliament News" />
        <img className="logo w" src={model.logoDark} alt="" />
        <i />
        <span>parlamentnews.mn</span>
        <em className="btag" id="btag">
          {model.tagline}
        </em>
      </Link>

      <nav className="nav lbl">
        <span className="navc" id="navc">
          {model.navMain.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </span>

        <ThemeButton />

        <Link className="live" href="/c/video" id="live">
          Шууд
        </Link>

        <button className="burger" id="burger" type="button" aria-label="Цэс ба хайлт">
          <i />
          <i />
        </button>
      </nav>

      {/*
        ЦЭСНИЙ ДООД МӨР. `:root[data-menu=below]` үед л харагдана (CSS).
        Өмнө нь `hero.tsx` дотор ХООСОН байсан тул «Толгойн доор» горим
        нь хоосон хар зурвас гаргадаг байв — мөн зөвхөн нүүр хуудсанд.
        Толгой нь layout-д байдаг тул эндээс бүх хуудсанд хүрнэ.
      */}
      <nav className="nav2 lbl" id="nav2" aria-label="Ангилал">
        {model.items.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
