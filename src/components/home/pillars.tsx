"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ArrowRight, Check, Code2, KeyRound, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SectionHeading } from "@/components/shared/section-heading";
import { DomainSearchTeaser } from "@/components/domains/domain-search-teaser";
import type { Service } from "@/data/services";

/**
 * What Nuul sells, said plainly: two pillars (websites/systems and official
 * licences) plus domains. Every other service stays reachable as a chip, so
 * nothing in the catalogue disappears — it just stops competing for the eye.
 */
export function Pillars({ services }: { services: Service[] }) {
  const t = useTranslations("home.tech");
  const tc = useTranslations("common");
  const webPoints = t.raw("webPoints") as string[];
  const licPoints = t.raw("licPoints") as string[];
  const others = services.filter((s) => s.slug !== "web-development");

  const card =
    "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-fg/10 bg-card p-7 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-20px_rgba(15,23,42,0.2)] dark:shadow-none sm:p-9 transition-colors hover:border-fg/20";

  return (
    <section id="services" className="relative overflow-x-clip py-24 lg:py-32">
      <div className="container-wide">
        <SectionHeading
          label={t("pillarsLabel")}
          title={t.rich("pillarsTitle", { accent: (c) => <span className="text-gradient-accent">{c}</span> })}
          description={t("pillarsDesc")}
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          {/* Websites & systems */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={card}>
              <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-accent/20 blur-[90px] transition-opacity group-hover:opacity-80" />
              <div className="flex items-center justify-between">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                  <Code2 className="size-7" />
                </span>
                <span className="font-mono text-xs text-fg/40">web.build()</span>
              </div>
              <h3 className="mt-8 text-2xl font-bold tracking-tight sm:text-3xl">{t("webTitle")}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{t("webDesc")}</p>
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {webPoints.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-fg/80">
                    <Check className="size-4 shrink-0 text-accent-cyan" /> {p}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-3 pt-8">
                <a
                  href="#estimate"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent/90"
                >
                  {t("webCta")} <ArrowRight className="size-4" />
                </a>
                <Link
                  href="/services/web-development"
                  className="inline-flex items-center gap-2 rounded-full border border-fg/15 px-5 py-2.5 text-sm font-medium text-fg/80 hover:bg-fg/5"
                >
                  {tc("learnMore")}
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Official licences */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={card}>
              <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-accent-cyan/15 blur-[90px]" />
              <div className="flex items-center justify-between">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-cyan/15 text-accent-cyan">
                  <KeyRound className="size-7" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-medium text-success">
                  <ShieldCheck className="size-3.5" /> {t("official")}
                </span>
              </div>
              <h3 className="mt-8 text-2xl font-bold tracking-tight sm:text-3xl">{t("licTitle")}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{t("licDesc")}</p>
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {licPoints.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-fg/80">
                    <Check className="size-4 shrink-0 text-accent-cyan" /> {p}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-3 pt-8">
                <Link
                  href="/software/pricing"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-fg/90"
                >
                  {t("licCta")} <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/software"
                  className="inline-flex items-center gap-2 rounded-full border border-fg/15 px-5 py-2.5 text-sm font-medium text-fg/80 hover:bg-fg/5"
                >
                  {t("allVendors")}
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Domain strip */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="mt-5 grid items-center gap-6 rounded-3xl border border-fg/10 bg-gradient-to-r from-accent/10 via-transparent to-accent-cyan/10 p-6 sm:p-8 lg:grid-cols-[1fr_1.3fr]"
        >
          <div>
            <h3 className="text-xl font-bold sm:text-2xl">{t("domainTitle")}</h3>
            <p className="mt-2 text-muted-foreground">{t("domainDesc")}</p>
          </div>
          <div className="[&>div]:mt-0 [&>div]:max-w-none">
            <DomainSearchTeaser />
          </div>
        </motion.div>

        {others.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-muted-foreground">{t("alsoLabel")}</span>
            {others.map((s) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className="rounded-full border border-fg/10 bg-fg/[0.03] px-3.5 py-1.5 text-sm text-fg/75 transition-colors hover:border-accent/40 hover:text-fg"
              >
                {s.title}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
