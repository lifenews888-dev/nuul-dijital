"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { motion, useInView, useMotionValueEvent, useScroll, useReducedMotion } from "framer-motion";
import { Lock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

type Step = { k: string; title: string; desc: string };

const CODE = [
  "export default function Home() {",
  "  const products = await db.product.findMany()",
  "  return (",
  "    <Store items={products}",
  "      payment={qpay} receipt={ebarimt} />",
  "  )",
  "}",
];

/**
 * A website assembling itself in a browser window, one stage per process
 * step. On wide screens the scene is pinned and scrubbed by scroll; on phones
 * it plays on its own once it scrolls into view, because pinning a tall
 * scene on a small screen feels like the page got stuck.
 */
function BrowserMock({ stage }: { stage: number }) {
  const wire = stage === 0;
  const designed = stage >= 1;
  const coding = stage === 2;
  const live = stage >= 3;

  const box = (extra: string) =>
    cn(
      "rounded-lg transition-all duration-700",
      wire ? "border border-dashed border-white/25 bg-transparent" : "border border-transparent",
      extra
    );

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0B0F19] shadow-2xl shadow-black/50">
      {/* Chrome */}
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </div>
        <div className="flex flex-1 items-center gap-2 rounded-md bg-white/5 px-3 py-1 font-mono text-[11px] text-white/50">
          <Lock className={cn("size-3 transition-colors", live ? "text-success" : "text-white/30")} />
          {live ? "https://танай-бизнес.mn" : "localhost:3000"}
        </div>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 font-mono text-[10px] transition-all duration-500",
            live ? "bg-success/15 text-success" : "bg-white/5 text-white/40"
          )}
        >
          {live ? "● ОНЛАЙН" : "DEV"}
        </span>
      </div>

      {/* Page */}
      <div className="relative grid gap-3 p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div className={box(cn("h-5 w-20", designed && "bg-gradient-to-r from-accent to-accent-cyan"))} />
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className={box(cn("h-3 w-10", designed && "bg-white/15"))} />
            ))}
          </div>
        </div>
        <div className={box(cn("grid h-28 place-items-center sm:h-36", designed && "bg-gradient-to-br from-accent/40 via-[#1E293B] to-accent-cyan/30"))}>
          <div className={cn("text-center transition-opacity duration-700", designed ? "opacity-100" : "opacity-0")}>
            <div className="text-lg font-bold text-white sm:text-xl">Танай бизнес онлайнд</div>
            <div className="mx-auto mt-2 h-6 w-24 rounded-full bg-white/90" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={box(cn("h-16 sm:h-20", designed && "bg-white/[0.06]"))}>
              <div
                className={cn(
                  "m-2 h-8 rounded-md transition-all duration-700 sm:h-10",
                  live ? ["bg-[#F59E0B]/60", "bg-[#22C55E]/50", "bg-[#8B5CF6]/60"][i] : designed ? "bg-white/10" : "bg-transparent"
                )}
              />
            </div>
          ))}
        </div>

        {/* Code overlay while developing */}
        <div
          className={cn(
            "absolute inset-x-3 bottom-3 rounded-xl border border-white/10 bg-black/85 p-3 font-mono text-[10.5px] leading-relaxed backdrop-blur transition-all duration-500 sm:inset-x-5 sm:text-xs",
            coding ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
          )}
        >
          {CODE.map((line, i) => (
            <div
              key={i}
              className="whitespace-pre text-white/80 transition-opacity"
              style={{ transitionDelay: coding ? `${i * 120}ms` : "0ms", opacity: coding ? 1 : 0, transitionDuration: "300ms" }}
            >
              <span className="mr-3 select-none text-white/25">{i + 1}</span>
              {line}
            </div>
          ))}
        </div>

        {/* Launch scores */}
        <div
          className={cn(
            "absolute right-4 top-14 flex flex-col gap-1.5 transition-all duration-700 sm:right-6",
            live ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"
          )}
        >
          {[
            ["Хурд", "98"],
            ["SEO", "100"],
            ["Утас", "✓"],
          ].map(([k, v]) => (
            <span key={k} className="flex items-center gap-1.5 rounded-full border border-success/30 bg-black/70 px-2.5 py-1 font-mono text-[10px] text-success backdrop-blur">
              <Zap className="size-3" /> {k} {v}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function StepList({ steps, stage }: { steps: Step[]; stage: number }) {
  return (
    <ol className="relative flex flex-col gap-2">
      <span className="absolute bottom-4 left-[15px] top-4 w-px bg-white/10" aria-hidden />
      <span
        className="absolute left-[15px] top-4 w-px bg-gradient-to-b from-accent to-accent-cyan transition-all duration-500"
        style={{ height: `calc(${(stage / (steps.length - 1)) * 100}% - 2rem)` }}
        aria-hidden
      />
      {steps.map((s, i) => {
        const active = i === stage;
        const done = i < stage;
        return (
          <li key={s.k} className="relative flex gap-4 py-2">
            <span
              className={cn(
                "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border font-mono text-xs transition-all duration-500",
                active
                  ? "border-accent-cyan bg-accent-cyan/15 text-accent-cyan shadow-[0_0_24px_rgba(34,211,238,0.35)]"
                  : done
                    ? "border-accent bg-accent text-white"
                    : "border-white/15 bg-[#05070D] text-white/40"
              )}
            >
              {s.k}
            </span>
            <div className={cn("transition-opacity duration-500", active ? "opacity-100" : "opacity-45")}>
              <div className="text-lg font-semibold">{s.title}</div>
              <p className={cn("mt-1 max-w-sm text-sm text-muted-foreground transition-all duration-500", active ? "max-h-24" : "max-h-0 overflow-hidden lg:max-h-24")}>
                {s.desc}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function BuildSequence() {
  const t = useTranslations("home.tech");
  const steps = t.raw("buildSteps") as Step[];
  const reduce = useReducedMotion();
  const pinRef = useRef<HTMLDivElement>(null);
  const autoRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Desktop: scroll scrubs the stage.
  const { scrollYProgress } = useScroll({ target: pinRef, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!wide) return;
    setStage(Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999)));
  });

  // Phones: play through once in view, then hold on the finished site.
  const inView = useInView(autoRef, { amount: 0.4 });
  useEffect(() => {
    if (wide) return;
    if (reduce) {
      setStage(steps.length - 1);
      return;
    }
    if (!inView) return;
    const id = setInterval(() => {
      setStage((s) => (s >= steps.length - 1 ? s : s + 1));
    }, 1500);
    return () => clearInterval(id);
  }, [wide, inView, reduce, steps.length]);

  const heading = (
    <div className="flex flex-col gap-4">
      <span className="section-label w-fit font-mono">
        <span className="size-1.5 rounded-full bg-accent" />
        {t("buildLabel")}
      </span>
      <h2 className="max-w-xl text-display-lg font-bold tracking-tight">
        {t.rich("buildTitle", { accent: (c) => <span className="text-gradient-accent">{c}</span> })}
      </h2>
    </div>
  );

  return (
    <section className="relative bg-[#05070D]">
      {/* Desktop: pinned, scroll-scrubbed */}
      <div ref={pinRef} className="relative hidden h-[320vh] lg:block">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-grid-dark [background-size:48px_48px] opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />
          <div className="container-wide relative grid w-full items-center gap-14 lg:grid-cols-[0.9fr_1.2fr]">
            <div>
              {heading}
              <div className="mt-10">
                <StepList steps={steps} stage={stage} />
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <BrowserMock stage={stage} />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Phones and tablets: plays by itself */}
      <div ref={autoRef} className="container-wide py-24 lg:hidden">
        {heading}
        <div className="mt-10">
          <BrowserMock stage={stage} />
        </div>
        <div className="mt-8">
          <StepList steps={steps} stage={stage} />
        </div>
      </div>
    </section>
  );
}
