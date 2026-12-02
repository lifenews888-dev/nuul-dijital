"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { OwnPlatform } from "@/lib/brand-settings";

/**
 * The platforms Nuul built and runs itself — the evidence behind the
 * "own platforms" figure, for a company too young to lean on client logos.
 * Edited in /admin/settings.
 */
export function OwnPlatforms({ platforms }: { platforms: OwnPlatform[] }) {
  const t = useTranslations("home.tech");
  if (!platforms.length) return null;

  return (
    <section className="relative py-24 lg:py-32">
      <div className="container-wide">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="flex flex-col gap-4 lg:sticky lg:top-28">
            <span className="section-label w-fit font-mono">
              <span className="size-1.5 rounded-full bg-accent" />
              {t("platformsLabel")}
            </span>
            <h2 className="text-display-lg font-bold tracking-tight">
              {t.rich("platformsTitle", { accent: (c) => <span className="text-gradient-accent">{c}</span> })}
            </h2>
            <p className="max-w-md text-lg text-muted-foreground">{t("platformsDesc")}</p>
            <div className="mt-2 font-mono text-6xl font-bold text-white/90">
              {platforms.length}
              <span className="text-accent-cyan">+</span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {platforms.map((p, i) => {
              const inner = (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-white/35">{String(i + 1).padStart(2, "0")}</span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-success">
                      <span className="size-1.5 rounded-full bg-success" /> live
                    </span>
                  </div>
                  <div className="mt-6 flex items-center justify-between gap-2">
                    <div className="text-xl font-bold tracking-tight">{p.name}</div>
                    {p.url && (
                      <ArrowUpRight className="size-4 text-white/40 transition-colors group-hover:text-accent-cyan" />
                    )}
                  </div>
                  {p.description && <p className="mt-1.5 text-sm text-muted-foreground">{p.description}</p>}
                </>
              );
              const cls =
                "group block h-full rounded-2xl border border-white/10 bg-[#080B13] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20";
              return (
                <motion.div
                  key={p.name}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: (i % 2) * 0.08 }}
                >
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noreferrer" className={cls}>
                      {inner}
                    </a>
                  ) : (
                    <div className={cls}>{inner}</div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
