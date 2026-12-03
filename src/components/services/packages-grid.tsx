"use client";

import * as React from "react";
import { Check, Clock } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SERVICE_PACKAGES } from "@/data/service-packages";
import { PLATFORMS } from "@/data/service-lines";

/** Plays a demo video only while the card is hovered or on screen (touch). */
function Demo({ video, image }: { video?: string; image: string }) {
  const ref = React.useRef<HTMLVideoElement>(null);
  return (
    <div
      className="dark-island relative aspect-[16/10] overflow-hidden bg-[#050914]"
      onMouseEnter={() => ref.current?.play().catch(() => {})}
      onMouseLeave={() => ref.current?.pause()}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
      {video && (
        <video
          ref={ref}
          src={video}
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500"
          onPlay={(e) => (e.currentTarget.style.opacity = "1")}
          onPause={(e) => (e.currentTarget.style.opacity = "0")}
        />
      )}
    </div>
  );
}

export function PackagesGrid() {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {SERVICE_PACKAGES.map((p) => (
        <article
          key={p.slug}
          id={`package-${p.slug}`}
          className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-fg/10 bg-card shadow-sm shadow-black/5 transition-all duration-700 hover:-translate-y-1 hover:shadow-xl hover:shadow-accent/10 dark:shadow-black/40"
        >
          {p.demo && <Demo video={p.demo.video} image={p.demo.image} />}
          <div className="flex flex-1 flex-col p-6">
            <h3 className="text-xl font-light tracking-[-0.03em]">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.pitch}</p>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-light tracking-tight">{p.priceMnt.toLocaleString("mn-MN")}₮</span>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="size-3.5" /> {p.days === 30 ? "сар бүр" : `${p.days} хоногт`}
              </span>
            </div>
            <ul className="mt-4 space-y-1.5 text-sm">
              {p.includes.map((i) => (
                <li key={i} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                  <span>{i}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {p.platforms.map((id) => (
                <span key={id} className="rounded-md border border-fg/10 bg-fg/[0.03] px-2 py-0.5 text-[11px] text-muted-foreground">
                  {PLATFORMS[id].name}
                </span>
              ))}
            </div>
            <div className="mt-auto pt-6">
              <Link
                href={`/contact?package=${p.slug}`}
                className="inline-flex w-full items-center justify-center rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                Захиалах
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
