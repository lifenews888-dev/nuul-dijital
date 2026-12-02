"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, KeyRound } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/magnetic";
import { TechGlobe } from "@/components/home/tech-globe";
import type { Stat } from "@/data/company";

/** Types the deploy command once, then shows the success line. */
function TerminalLine() {
  const t = useTranslations("home.tech");
  const reduce = useReducedMotion();
  const full = t("terminal");
  const [n, setN] = useState(reduce ? full.length : 0);

  useEffect(() => {
    if (reduce) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    const delay = setTimeout(() => {
      interval = setInterval(() => {
        setN((i) => {
          if (i + 1 >= full.length && interval) clearInterval(interval);
          return Math.min(i + 1, full.length);
        });
      }, 38);
    }, 900);
    return () => {
      clearTimeout(delay);
      if (interval) clearInterval(interval);
    };
  }, [full, reduce]);

  const done = n >= full.length;
  return (
    <div className="mt-7 w-full max-w-xl overflow-hidden rounded-xl border border-white/10 bg-black/60 font-mono text-[13px] shadow-2xl shadow-accent/5 backdrop-blur">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        <span className="size-2.5 rounded-full bg-[#FF5F57]" />
        <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="size-2.5 rounded-full bg-[#28C840]" />
        <span className="ml-2 text-[11px] text-white/40">~/nuul — zsh</span>
      </div>
      <div className="space-y-1 px-4 py-3 text-left">
        <div className="text-white/90">
          <span className="text-accent-cyan">❯</span> {full.slice(0, n)}
          {!done && <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-white/80" />}
        </div>
        <div className={done ? "text-success transition-opacity duration-500" : "opacity-0"}>
          ✓ {t("terminalDone")} <span className="hidden text-white/40 sm:inline">· https://танай-бизнес.mn</span>
        </div>
      </div>
    </div>
  );
}

export function TechHero({ stats }: { stats: Stat[] }) {
  const t = useTranslations("home.tech");
  const fade = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay },
  });

  return (
    <section className="relative overflow-hidden bg-[#05070D] pb-16 pt-28 text-white lg:min-h-[100svh] lg:pb-20 lg:pt-32">
      {/* Blueprint grid + glow */}
      <div className="pointer-events-none absolute inset-0 bg-grid-dark [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]" />
      <div className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-accent/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-[360px] w-[360px] rounded-full bg-accent-cyan/10 blur-[120px]" />

      <div className="container-wide relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] [&>*]:min-w-0">
        <div className="relative z-10 flex flex-col items-start">
          <motion.div {...fade(0)} className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-white/70">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              {t("status")}
            </span>
            <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent-cyan">
              {t("badge")}
            </span>
          </motion.div>

          <h1 className="mt-7 text-[clamp(2.4rem,5vw,4.6rem)] font-extrabold leading-[0.98] tracking-tight">
            <motion.span {...fade(0.1)} className="block">
              {t("title1")}
            </motion.span>
            <motion.span {...fade(0.2)} className="block">
              <span className="bg-gradient-to-r from-[#3B82F6] via-[#22D3EE] to-[#8B5CF6] bg-clip-text text-transparent">
                {t("title2")}
              </span>{" "}
              {t("title3")}
            </motion.span>
          </h1>

          <motion.p {...fade(0.45)} className="mt-6 max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">
            {t("subtitle")}
          </motion.p>

          <motion.div {...fade(0.55)} className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Magnetic>
              <Button asChild variant="gradient" size="lg" className="w-full sm:w-auto">
                <Link href="/quote">
                  {t("ctaPrimary")} <ArrowRight className="size-5" />
                </Link>
              </Button>
            </Magnetic>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full border-white/20 bg-white/5 text-white hover:bg-white/10 sm:w-auto"
            >
              <Link href="/software/pricing">
                <KeyRound className="size-4" /> {t("ctaSecondary")}
              </Link>
            </Button>
          </motion.div>

          <motion.ul {...fade(0.6)} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-wider text-white/45">
            {["QPay · И-баримт", "Албан ёсны лиценз", ".mn домэйн", "AI туслах 24/7"].map((x) => (
              <li key={x} className="flex items-center gap-1.5">
                <span className="size-1 rounded-full bg-accent-cyan" /> {x}
              </li>
            ))}
          </motion.ul>

          <motion.div {...fade(0.65)} className="w-full">
            <TerminalLine />
          </motion.div>
        </div>

        {/* On phones the globe sits faded behind the headline; from lg it
            takes its own column. The motion wrapper is inside so its opacity
            animation does not override the faded state. */}
        <div className="pointer-events-none absolute -right-32 -top-12 aspect-square w-[380px] opacity-40 sm:-right-20 sm:w-[460px] lg:pointer-events-auto lg:relative lg:right-auto lg:top-auto lg:mx-auto lg:w-full lg:max-w-[600px] lg:opacity-100">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <TechGlobe className="absolute inset-0 size-full" />
            {/* Corner brackets: a HUD frame around the globe */}
            {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "bottom-0 left-0 border-b border-l", "bottom-0 right-0 border-b border-r"].map((c) => (
              <span key={c} className={`pointer-events-none absolute hidden size-6 border-accent-cyan/40 lg:block ${c}`} />
            ))}
          </motion.div>
        </div>
      </div>

      {stats.length > 0 && (
        <motion.div
          {...fade(0.9)}
          className="container-wide relative mt-12 lg:mt-16"
        >
          <div
            className={`grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 ${
              stats.length === 3 ? "grid-cols-3" : stats.length === 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"
            }`}
          >
            {stats.map((s) => (
              <div key={s.label} className="bg-[#070A12] p-5 text-center">
                <div className="font-mono text-3xl font-bold sm:text-4xl">
                  {s.value}
                  <span className="text-accent-cyan">{s.suffix}</span>
                </div>
                <div className="mt-1 text-xs text-white/55 sm:text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
      {/* Blend the hero's deeper black into the page background */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background" />
    </section>
  );
}
