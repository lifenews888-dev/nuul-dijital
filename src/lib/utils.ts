import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Date label that renders the same on the server and in every browser.
 * Intl data for "mn-MN" differs between Node and browsers (some fall back to
 * English), which caused hydration mismatches, so Mongolian is built by hand
 * in Ulaanbaatar time.
 */
export function formatDate(date: Date | string, locale = "mn-MN") {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  if (locale.startsWith("mn")) {
    const ub = new Date(d.getTime() + 8 * 60 * 60 * 1000);
    return `${ub.getUTCFullYear()} оны ${ub.getUTCMonth() + 1}-р сарын ${ub.getUTCDate()}`;
  }
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Ulaanbaatar",
  }).format(d);
}

export function readingTime(text: string) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\wЀ-ӿ\s-]/g, "")
    .replace(/\s+/g, "-");
}
