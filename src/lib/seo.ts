import type { Metadata } from "next";
import { siteConfig } from "./site";

type SEOProps = {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  keywords?: string[];
};

/** Search results cut titles near 60 characters and descriptions near 160. */
const TITLE_MAX = 65;
const DESC_MAX = 160;

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:—–-]+$/, "")}…`;
}

export function buildMetadata({
  title,
  description = siteConfig.description,
  path = "/",
  image,
  type = "website",
  publishedTime,
  keywords = [],
}: SEOProps = {}): Metadata {
  // The brand suffix is dropped when it would push the title past what search
  // results show; the page's own words matter more than the name.
  const branded = title ? `${title} — ${siteConfig.name}` : `${siteConfig.name} — ${siteConfig.tagline}`;
  const fullTitle = title && branded.length > TITLE_MAX ? clip(title, TITLE_MAX) : branded;
  description = clip(description, DESC_MAX);
  const url = `${siteConfig.url}${path}`;
  // A page that sets openGraph replaces the parent's whole openGraph object, so
  // the generated app/opengraph-image would be lost — name it explicitly.
  const ogImage = image ?? `${siteConfig.url}/opengraph-image`;
  const images = [{ url: ogImage, width: 1200, height: 630, alt: siteConfig.name }];

  return {
    title: fullTitle,
    description,
    keywords: [
      "дижитал агентлаг",
      "вэб хөгжүүлэлт",
      "AI чатбот",
      "автоматжуулалт",
      "Монгол",
      "Nuul Digital",
      ...keywords,
    ],
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type,
      ...(publishedTime ? { publishedTime } : {}),
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
  };
}

/** JSON-LD Organization structured data. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo.png`, // public/logo.png, 512×512
    description: siteConfig.description,
    email: siteConfig.email,
    telephone: siteConfig.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Улаанбаатар",
      addressCountry: "MN",
    },
    sameAs: Object.values(siteConfig.social),
  };
}
