"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Magnetic } from "@/components/motion/magnetic";

const EASE = [0.16, 1, 0.3, 1] as const;

/** The page theme, kept in sync when the visitor flips the switch. */
function useTheme(): "light" | "dark" {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  React.useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.classList.contains("light") ? "light" : "dark");
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return theme;
}

/**
 * Background film: frosted-glass steppe with a ribbon of light, one cut for
 * each theme (Magnific / Seedance, seamless 8 s loop). Only the cut for the
 * current theme is downloaded; reduced-motion visitors get the still.
 */
function HeroFilm() {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLVideoElement>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    setReady(false);
    const v = ref.current;
    if (!v || reduce) return;
    v.load();
    v.play().catch(() => undefined);
  }, [theme, reduce]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Stills paint instantly and stay as the fallback. */}
      <picture>
        <source media="(max-width: 767px)" srcSet={`/media/hero-${theme}-sm.webp`} />
        <img
          src={`/media/hero-${theme}.webp`}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover"
          fetchPriority="high"
        />
      </picture>
      {!reduce && (
        <video
          ref={ref}
          key={theme}
          className="absolute inset-0 size-full object-cover transition-opacity duration-1000"
          style={{ opacity: ready ? 1 : 0 }}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={`/media/hero-${theme}.webp`}
          onCanPlay={() => setReady(true)}
          aria-hidden="true"
        >
          <source src={`/media/hero-${theme}.mp4`} type="video/mp4" />
        </video>
      )}
    </div>
  );
}

const TAGS = ["Вэб систем", "Албан ёсны лиценз", ".mn домэйн", "AI туслах"];

/**
 * Full-screen film hero. Navigation floats above it; the copy sits low on a
 * fade into the page colour, so it reads in both themes.
 */
export function VideoHero() {
  const t = useTranslations("home.tech");
  const sectionRef = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  // The film drifts and dims as the page moves on: depth without a parallax library.
  const filmScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const filmOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.35]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -80]);

  const up = (delay: number, y = 16) => ({
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: EASE },
  });

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden"
    >
      {/* Backdrop: film + scrims. Its bottom edge fades out so the hero melts
          into the page's fixed aurora instead of ending on a hard line. The
          copy sits outside this layer and is never faded. */}
      <div
        className="pointer-events-none absolute inset-0 bg-background"
        style={{
          maskImage: "linear-gradient(to bottom, #000 80%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 80%, transparent 100%)",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.8, ease: EASE }}
          className="absolute inset-0"
        >
          <motion.div style={{ scale: filmScale, opacity: filmOpacity }} className="absolute inset-0">
            <HeroFilm />
          </motion.div>
        </motion.div>

        {/* Fade into the page so the copy reads on any frame of the film. */}
        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-background via-background/80 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background/70 to-transparent" />
      </div>

      <motion.div style={{ y: copyY }} className="container-wide relative z-10 pb-10 pt-40 sm:pb-14">
        <motion.div
          {...up(0.5, 20)}
          className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-3xl">
            <motion.div {...up(0.6)} className="flex items-center gap-2.5 text-[13px] text-fg/60">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-cyan opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-fg" />
              </span>
              {t("badge")}
            </motion.div>

            <motion.h1
              {...up(0.8, 20)}
              className="mt-5 text-[clamp(2.4rem,8vw,4.75rem)] font-light leading-[1] tracking-[-0.035em] text-foreground md:text-[clamp(2.75rem,5.6vw,5.25rem)]"
            >
              {t("title1")}
              <br />
              <span className="font-normal">
                <span className="bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#2563EB] bg-[length:200%_100%] bg-clip-text text-transparent animate-gradient-shift">
                  {t("title2")}
                </span>{" "}
                {t("title3")}.
              </span>
            </motion.h1>

            <motion.p {...up(0.9)} className="mt-5 max-w-xl text-[15px] leading-relaxed text-fg/60 sm:text-base">
              {t("subtitle")}
            </motion.p>

            <motion.div {...up(1.0)} className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link
                  href="/quote"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-foreground py-1.5 pl-1.5 pr-5 text-[13px] font-medium text-background transition-transform hover:scale-[1.02]"
                >
                  <span className="flex size-8 items-center justify-center rounded-full bg-background text-foreground transition-transform duration-500 group-hover:rotate-90">
                    <Plus className="size-3.5" strokeWidth={3} />
                  </span>
                  {t("ctaPrimary")}
                </Link>
              </Magnetic>
              <Link
                href="/software/pricing"
                className="inline-flex items-center gap-2 rounded-full border border-fg/35 px-5 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:bg-fg/5"
              >
                {t("ctaSecondary")} <ArrowRight className="size-3.5" />
              </Link>
            </motion.div>
          </div>

          <motion.ul {...up(1.1)} className="flex flex-wrap gap-2 md:max-w-[17rem] md:justify-end">
            {TAGS.map((x, i) => (
              <motion.li
                key={x}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1.15 + i * 0.07, ease: EASE }}
                className="rounded-full border border-fg/[0.12] bg-background/70 px-3.5 py-1.5 text-[11px] text-fg/75 backdrop-blur"
              >
                {x}
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>
      </motion.div>
    </section>
  );
}
