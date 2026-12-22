import { Facebook, Github, Globe, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { footerNav, siteConfig } from "@/lib/site";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Logo } from "@/components/shared/logo";
import { getSocialLinks } from "@/lib/brand-settings";
import { BrandFilm } from "@/components/home/brand-film";

const SOCIAL_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  facebook: { icon: Facebook, label: "Facebook" },
  instagram: { icon: Instagram, label: "Instagram" },
  linkedin: { icon: Linkedin, label: "LinkedIn" },
  twitter: { icon: Twitter, label: "X (Twitter)" },
  youtube: { icon: Youtube, label: "YouTube" },
  github: { icon: Github, label: "GitHub" },
  website: { icon: Globe, label: "Вэбсайт" },
};

export async function Footer({ logoUrl }: { logoUrl?: string | null }) {
  const [t, social] = await Promise.all([getTranslations("footer"), getSocialLinks()]);
  const colTitle: Record<string, string> = {
    "Компани": t("colCompany"),
    "Үйлчилгээ": t("colServices"),
    "Бүтээгдэхүүн": t("colProducts"),
    "Нөөц": t("colResources"),
  };
  return (
    <footer className="relative overflow-hidden border-t border-fg/10 bg-card">
      <BrandFilm band />
      <div className="absolute -top-40 left-1/2 h-80 w-[800px] -translate-x-1/2 glow-accent opacity-50" />
      <div className="container-wide relative py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div className="flex flex-col gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <Logo size={logoUrl ? 60 : 40} src={logoUrl} />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t("tagline")}
            </p>
            <div className="flex flex-col gap-3 text-sm text-muted-foreground">
              <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-3 hover:text-foreground">
                <Mail className="size-4 text-accent" /> {siteConfig.email}
              </a>
              <a href={`tel:${siteConfig.phone}`} className="flex items-center gap-3 hover:text-foreground">
                <Phone className="size-4 text-accent" /> {siteConfig.phone}
              </a>
              <span className="flex items-center gap-3">
                <MapPin className="size-4 text-accent" /> {siteConfig.address}
              </span>
            </div>
          </div>

          {footerNav.map((col) => (
            <div key={col.title} className="flex flex-col gap-4">
              <h4 className="text-sm font-semibold text-foreground">{colTitle[col.title] ?? col.title}</h4>
              <ul className="flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 grid gap-8 rounded-3xl border border-fg/10 bg-fg/[0.02] p-8 lg:grid-cols-2 lg:items-center">
          <div>
            <h4 className="text-xl font-semibold">{t("newsletterTitle")}</h4>
            <p className="mt-2 text-sm text-muted-foreground">{t("newsletterSubtitle")}</p>
          </div>
          <NewsletterForm />
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-6 border-t border-fg/10 pt-8 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {siteConfig.legalName} · ТТД / Reg. No. {siteConfig.registrationNumber}. {t("rights")}
            <span className="mt-1 block text-xs">
              Adobe is either a registered trademark or a trademark of Adobe in the United States and/or other countries.
            </span>
          </p>
          <div className="flex items-center gap-5">
            {Object.entries(social).map(([key, href]) => {
              const meta = SOCIAL_ICONS[key] ?? { icon: Globe, label: key };
              const Icon = meta.icon;
              return (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={meta.label}
                  title={meta.label}
                  className="flex size-10 items-center justify-center rounded-full border border-fg/10 text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground"
                >
                  <Icon className="size-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
