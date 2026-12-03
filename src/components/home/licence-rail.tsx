"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { RegistryIcon } from "@/components/shared/registry-icon";
import { cn } from "@/lib/utils";

export type RailVendor = {
  slug: string;
  name: string;
  tagline: string;
  icon: string;
  accent?: "blue" | "cyan";
  /** Lowest live price (₮, VAT included) among the vendor's SKUs, if any are priced. */
  fromMnt: number | null;
};

const fmt = (n: number) => new Intl.NumberFormat("mn-MN").format(Math.round(n));

function VendorCard({ v, i }: { v: RailVendor; i: number }) {
  const t = useTranslations("home.tech");
  return (
    <Link
      href={`/software/${v.slug}`}
      className="group relative flex h-full w-[78vw] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-fg/10 bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(15,23,42,0.18)] dark:shadow-none transition-all duration-300 hover:-translate-y-1 hover:border-accent-cyan/40 sm:w-[320px] lg:w-[340px]"
    >
      <span className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-accent/10 blur-3xl transition-opacity group-hover:opacity-100" />
      <div className="flex items-start justify-between">
        <span
          className={cn(
            "flex size-12 items-center justify-center rounded-2xl",
            v.accent === "cyan" ? "bg-accent-cyan/15 text-accent-cyan" : "bg-accent/15 text-accent"
          )}
        >
          <RegistryIcon name={v.icon} className="size-6" />
        </span>
        <span className="font-mono text-xs text-fg/30">{String(i + 1).padStart(2, "0")}</span>
      </div>
      <div className="mt-8 text-2xl font-bold tracking-tight">{v.name}</div>
      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{v.tagline}</p>
      <div className="mt-auto pt-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
          <ShieldCheck className="size-3.5" /> {t("official")}
        </span>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div className={cn("font-semibold", v.fromMnt ? "text-xl text-fg" : "text-sm text-fg/70")}>
            {v.fromMnt ? t("fromPrice", { price: fmt(v.fromMnt) }) : t("askPrice")}
          </div>
          <span className="flex size-9 items-center justify-center rounded-full border border-fg/15 text-fg/60 transition-colors group-hover:border-accent-cyan group-hover:text-accent-cyan">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/**
 * Licence brands on a horizontal rail. On desktop the section pins and
 * vertical scroll slides the rail sideways; on phones it is a plain swipe
 * row with snap points.
 */
export function LicenceRail({ vendors }: { vendors: RailVendor[] }) {
  const t = useTranslations("home.tech");
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const measure = () => {
      const el = trackRef.current;
      if (!el) return;
      setDistance(Math.max(0, el.scrollWidth - window.innerWidth + 48));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [vendors.length]);

  const { scrollYProgress } = useScroll({ target: pinRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  if (!vendors.length) return null;

  const heading = (
    <div className="container-wide flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div className="flex flex-col gap-4">
        <span className="section-label w-fit font-mono">
          <span className="size-1.5 rounded-full bg-accent" />
          {t("licRailLabel")}
        </span>
        <h2 className="max-w-2xl text-display-lg font-light tracking-[-0.035em]">
          {t.rich("licRailTitle", { accent: (c) => <span className="text-gradient-accent">{c}</span> })}
        </h2>
        <p className="max-w-xl text-lg text-muted-foreground">{t("licRailDesc")}</p>
      </div>
      <Link
        href="/software/pricing"
        className="inline-flex w-fit items-center gap-2 rounded-full border border-fg/15 px-5 py-2.5 text-sm font-medium text-fg/85 hover:bg-fg/5"
      >
        {t("licCta")} <ArrowRight className="size-4" />
      </Link>
    </div>
  );

  return (
    <section className="relative">
      {/* Desktop: pinned horizontal scroll */}
      <div ref={pinRef} className="relative hidden lg:block" style={{ height: `calc(100vh + ${distance}px)` }}>
        <div className="sticky top-0 flex h-screen flex-col justify-center gap-12 overflow-hidden">
          {heading}
          <motion.div ref={trackRef} style={{ x }} className="flex gap-5 pl-[max(1.5rem,calc((100vw-1280px)/2+1.5rem))] pr-12">
            {vendors.map((v, i) => (
              <VendorCard key={v.slug} v={v} i={i} />
            ))}
            <Link
              href="/software"
              className="flex w-[260px] shrink-0 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-fg/15 text-fg/70 transition-colors hover:border-accent-cyan/50 hover:text-fg"
            >
              <span className="text-4xl font-bold">36</span>
              <span className="text-sm">{t("allVendors")} →</span>
            </Link>
          </motion.div>
          <div className="container-wide">
            <div className="h-px w-full bg-fg/10">
              <motion.div style={{ width: bar }} className="h-px bg-gradient-to-r from-accent to-accent-cyan" />
            </div>
          </div>
        </div>
      </div>

      {/* Phones: swipe row */}
      <div className="py-24 lg:hidden">
        {heading}
        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none]">
          {vendors.map((v, i) => (
            <VendorCard key={v.slug} v={v} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
