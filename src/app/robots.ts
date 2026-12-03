import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private, token-signed pages (quotes, clarifications, distributor
      // replies) and the client portal carry noindex too; keep crawlers out.
      disallow: [
        "/api/",
        "/admin/",
        "/app/",
        "/*distributor/rfq/",
        "/*software/quote/",
        "/*software/clarify/",
        "/*software/ms-setup/",
        "/*brief/clarify/",
      ],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
