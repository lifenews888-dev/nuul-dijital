"use client";

import { motion } from "framer-motion";

/** Lifts its content out of an invisible slot, the way the hero headline arrives. */
export function MaskRise({
  children,
  delay = 0,
  className,
  inView = false,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  /** Wait until it scrolls into view instead of playing on load. */
  inView?: boolean;
}) {
  return (
    <span className={`block overflow-hidden pb-[0.08em] ${className ?? ""}`}>
      <motion.span
        className="block"
        initial={{ y: "105%" }}
        {...(inView ? { whileInView: { y: 0 }, viewport: { once: true, margin: "-60px" } } : { animate: { y: 0 } })}
        transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}
