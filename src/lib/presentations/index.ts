import { MONT_PAGES, montPageByKey, montPageImage } from "@/data/mont-catalog";
import { buildCompanyDeck } from "./company-deck";
import { buildProductDeck, CHAPTER_TITLES } from "./product-deck";
import type { AssetLoader } from "./deck-kit";

export { CHAPTER_TITLES };
export const COMPANY_DECK_KEY = "nuul-digital";

export type DeckEntry = {
  key: string;
  title: string;
  vendorName: string;
  chapter: number;
  image: string;
  fileName: string;
};

const fileSafe = (s: string) =>
  s.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim();

export const COMPANY_DECK: DeckEntry = {
  key: COMPANY_DECK_KEY,
  title: "Нүүл Дижитал — компанийн танилцуулга",
  vendorName: "Nuul Digital",
  chapter: 0,
  image: "/media/catalog/nuul-digital.webp",
  fileName: "Nuul Digital - Компанийн танилцуулга.pptx",
};

export const PRODUCT_DECKS: DeckEntry[] = MONT_PAGES.map((p) => ({
  key: p.key,
  title: p.title,
  vendorName: p.vendorName,
  chapter: p.category,
  image: montPageImage(p.key),
  fileName: `${fileSafe(p.title)} - Nuul Digital.pptx`,
}));

export function deckEntry(key: string): DeckEntry | undefined {
  return key === COMPANY_DECK_KEY ? COMPANY_DECK : PRODUCT_DECKS.find((d) => d.key === key);
}

export async function buildDeck(key: string, load: AssetLoader): Promise<Buffer | null> {
  if (key === COMPANY_DECK_KEY) return buildCompanyDeck(load);
  const page = montPageByKey(key);
  return page ? buildProductDeck(page, load) : null;
}
