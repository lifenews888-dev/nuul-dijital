"use client";

import { motion } from "framer-motion";
import { Counter } from "@/components/motion/counter";
import type { Stat } from "@/data/company";

/** Verified figures from the admin, counted up as they scroll in. Hidden when there are none. */
export function StatsBand({ stats }: { stats: Stat[] }) {
  if (!stats.length) return null;
  return (
    <section className="container-wide relative -mt-2 pb-6">
      <div
        className={`grid gap-px overflow-hidden rounded-3xl border border-fg/10 bg-fg/10 ${
          stats.length === 3 ? "grid-cols-3" : stats.length === 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"
        }`}
      >
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="bg-background p-6 text-center"
          >
            <div className="text-3xl font-light tracking-tight sm:text-4xl">
              <Counter to={s.value} />
              <span className="text-accent-cyan">{s.suffix}</span>
            </div>
            <div className="mt-1 text-xs text-fg/55 sm:text-sm">{s.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
