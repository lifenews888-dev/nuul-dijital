"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";

/**
 * The 10-second Nuul Digital logo film. Plays once, muted, when it scrolls
 * into view, then rests on its final frame (logo + tagline) with a replay
 * button. Reduced-motion visitors get the final frame as a still.
 */
const HOLD_AT = 8.3;

export function BrandFilm({ className, band = false }: { className?: string; band?: boolean }) {
  const ref = React.useRef<HTMLVideoElement>(null);
  const [ended, setEnded] = React.useState(false);
  const reduce = useReducedMotion();

  React.useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && v.paused && v.currentTime < HOLD_AT) v.play().catch(() => {});
      },
      { threshold: 0.5 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  const replay = () => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = 0;
    setEnded(false);
    v.play().catch(() => {});
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 40 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      className={
        (band
          ? "dark-island group relative overflow-hidden bg-[#050914] "
          : "dark-island group relative overflow-hidden rounded-[2rem] border border-fg/10 bg-[#050914] shadow-2xl shadow-accent/10 ") +
        (className ?? "")
      }
    >
      <div className={band ? "relative h-[clamp(16rem,40vw,56rem)] w-full" : "relative aspect-video w-full"}>
        {reduce ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/media/brand-intro.webp" alt="Nuul Digital" className="absolute inset-0 size-full object-cover" />
        ) : (
          <video
            ref={ref}
            className="absolute inset-0 size-full object-cover object-[50%_45%]"
            poster="/media/brand-intro.webp"
            muted
            playsInline
            preload="metadata"
            onTimeUpdate={(e) => {
              // The film fades to black after the tagline; rest on the full frame.
              const v = e.currentTarget;
              if (!ended && v.currentTime >= HOLD_AT) {
                v.pause();
                setEnded(true);
              }
            }}
            aria-label="Nuul Digital танилцуулга видео"
          >
            <source src="/media/brand-intro-720.mp4" type="video/mp4" media="(max-width: 767px)" />
            <source src="/media/brand-intro.mp4" type="video/mp4" />
          </video>
        )}
        {band && (
          <>
            {/* Melt the film into the footer colour, top and bottom. */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#050914] to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-card to-transparent" />
          </>
        )}
      </div>
      {!reduce && (
        <button
          type="button"
          onClick={replay}
          className={
            (band ? "absolute bottom-8 right-6 lg:right-10 " : "absolute bottom-4 right-4 ") + "inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3.5 py-1.5 text-xs text-white/85 backdrop-blur-md transition-opacity duration-500 hover:bg-black/60 " +
            (ended ? "opacity-100" : "pointer-events-none opacity-0")
          }
        >
          <RotateCcw className="size-3.5" /> Дахин үзэх
        </button>
      )}
    </motion.div>
  );
}
