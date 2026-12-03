"use client";

import * as React from "react";
import { motion, type Variants } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * One entrance per section, each a different gesture from the same family
 * (same easing, same 0.9–1.1 s timing), so the page reads as one piece while
 * every block arrives in its own way.
 */
export type SectionMotion = "rise" | "clip" | "blur" | "scale" | "left" | "right" | "fade" | "tilt";

const VARIANTS: Record<SectionMotion, Variants> = {
  rise: { hidden: { opacity: 0, y: 60 }, show: { opacity: 1, y: 0 } },
  clip: {
    hidden: { opacity: 0, clipPath: "inset(18% 6% 0% 6% round 32px)" },
    show: { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 0px)" },
  },
  blur: { hidden: { opacity: 0, filter: "blur(18px)", scale: 1.03 }, show: { opacity: 1, filter: "blur(0px)", scale: 1 } },
  scale: { hidden: { opacity: 0, scale: 0.94 }, show: { opacity: 1, scale: 1 } },
  left: { hidden: { opacity: 0, x: -80 }, show: { opacity: 1, x: 0 } },
  right: { hidden: { opacity: 0, x: 80 }, show: { opacity: 1, x: 0 } },
  fade: { hidden: { opacity: 0 }, show: { opacity: 1 } },
  tilt: {
    hidden: { opacity: 0, rotateX: 14, y: 40, transformPerspective: 1200 },
    show: { opacity: 1, rotateX: 0, y: 0, transformPerspective: 1200 },
  },
};

export function SectionReveal({
  children,
  motion: kind = "rise",
  className,
}: {
  children: React.ReactNode;
  motion?: SectionMotion;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={VARIANTS[kind]}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: kind === "fade" ? 0.9 : 1.05, ease: EASE }}
      style={{ transformOrigin: "50% 0%", willChange: "transform, opacity" }}
    >
      {children}
    </motion.div>
  );
}
