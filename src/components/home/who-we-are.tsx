"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ArrowRight, Compass, Target, Zap } from "lucide-react";
import { Link } from "@/i18n/navigation";

/**
 * Says who Nuul is before saying what it sells: the company, where it sits,
 * what it is for. The ID card on the right prints the legal name and
 * registration number from /admin/settings (company profile), so the trust
 * signal stays correct without a deploy; lines with no value are left out.
 */
export function WhoWeAre({
  legalName,
  regNumber,
  address,
}: {
  legalName: string;
  regNumber: string;
  address: string;
}) {
  const t = useTranslations("home.tech");

  const rows: [string, string, string?][] = [
    [t("idName"), legalName],
    ...(regNumber ? ([[t("idReg"), regNumber]] as [string, string][]) : []),
    [t("idPlace"), address],
    [t("idSince"), "2025"],
    [t("idFocus"), t("idFocusValue")],
    [t("idEdge"), t("idEdgeValue")],
    [t("idStatus"), t("idStatusValue"), "status"],
  ];

  const tiles = [
    { icon: Target, title: t("whoMissionTitle"), body: t("whoMission") },
    { icon: Compass, title: t("whoVisionTitle"), body: t("whoVision") },
    { icon: Zap, title: t("whoHowTitle"), body: t("whoHow") },
  ];

  return (
    <section id="who" className="relative overflow-hidden py-24 lg:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-[min(1100px,90vw)] -translate-x-1/2 bg-gradient-to-r from-transparent via-accent-cyan/40 to-transparent" />
      <div className="container-wide grid items-start gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16 [&>*]:min-w-0">
        <div>
          <span className="section-label w-fit font-mono">
            <span className="size-1.5 rounded-full bg-accent" />
            {t("whoLabel")}
          </span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-5 text-display-xl font-bold tracking-tight"
          >
            {t.rich("whoTitle", { accent: (c) => <span className="text-gradient-accent">{c}</span> })}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70 sm:text-xl"
          >
            {t("whoLead")}
          </motion.p>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {tiles.map((tile, i) => (
              <motion.div
                key={tile.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: 0.15 + i * 0.08 }}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
              >
                <tile.icon className="size-5 text-accent-cyan" />
                <div className="mt-4 font-semibold">{tile.title}</div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{tile.body}</p>
              </motion.div>
            ))}
          </div>

          <Link
            href="/about"
            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-accent-cyan hover:underline"
          >
            {t("whoMore")} <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* company.json — the company at a glance, in the language of the trade */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotateX: 8 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:sticky lg:top-28"
        >
          <div className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-accent/25 via-transparent to-accent-cyan/20 blur-2xl" />
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#070A12]/95 shadow-2xl shadow-black/60">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-[#FF5F57]" />
              <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="size-2.5 rounded-full bg-[#28C840]" />
              <span className="ml-2 font-mono text-[11px] text-white/40">{t("idTitle")}</span>
            </div>
            <div className="overflow-x-auto p-5 font-mono text-[12.5px] leading-7 sm:p-6 sm:text-[13.5px]">
              <div className="text-white/50">{"{"}</div>
              {rows.map(([k, v, kind], i) => (
                <motion.div
                  key={k}
                  initial={{ opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: 0.3 + i * 0.12 }}
                  className="pl-5 [overflow-wrap:anywhere] sm:whitespace-nowrap"
                >
                  <span className="text-accent-cyan">&quot;{k}&quot;</span>
                  <span className="text-white/40">: </span>
                  {kind === "status" ? (
                    <span className="text-success">&quot;● {v}&quot;</span>
                  ) : (
                    <span className="text-[#FBBF77]">&quot;{v}&quot;</span>
                  )}
                  {i < rows.length - 1 && <span className="text-white/40">,</span>}
                </motion.div>
              ))}
              <div className="text-white/50">{"}"}</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
