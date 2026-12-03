/**
 * Default artwork for the built-in services. An image uploaded from admin
 * always wins; these Magnific renders (public/media/services) only fill the
 * gap so no service card or page is left without a picture.
 */
const DEFAULTS = new Set([
  "web-development",
  "ai-chatbots",
  "automation",
  "ecommerce",
  "mobile-apps",
  "ui-ux-design",
  "branding",
  "cloud-infrastructure",
  "digital-marketing",
]);

export function serviceImage(
  s: { slug: string; image?: string | null },
  size: "lg" | "sm" = "lg"
): string | null {
  if (s.image) return s.image;
  if (!DEFAULTS.has(s.slug)) return null;
  return `/media/services/${s.slug}${size === "sm" ? "-sm" : ""}.webp`;
}
