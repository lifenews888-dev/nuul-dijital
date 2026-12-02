"use client";

import { useEffect, useRef } from "react";

/**
 * A dotted globe with data arcs leaving Ulaanbaatar — drawn on a 2D canvas so
 * the homepage does not pay for a WebGL library. It sways around Mongolia
 * instead of spinning, so the arcs stay on the visible side, pauses when it
 * scrolls out of view, and draws one still frame for reduced motion.
 */

type Vec = [number, number, number];

const UB = { lat: 47.92, lon: 106.92 };
const DESTINATIONS = [
  { lat: 35.68, lon: 139.69 }, // Tokyo
  { lat: 37.57, lon: 126.98 }, // Seoul
  { lat: 39.9, lon: 116.4 }, // Beijing
  { lat: 1.35, lon: 103.82 }, // Singapore
  { lat: 50.11, lon: 8.68 }, // Frankfurt
  { lat: 55.75, lon: 37.62 }, // Moscow
  { lat: 37.77, lon: -122.42 }, // San Francisco
  { lat: -33.87, lon: 151.21 }, // Sydney
  { lat: 22.32, lon: 114.17 }, // Hong Kong
];

const toVec = (lat: number, lon: number): Vec => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)];
};

function slerp(a: Vec, b: Vec, t: number): Vec {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  if (omega < 1e-4) return a;
  const s = Math.sin(omega);
  const k1 = Math.sin((1 - t) * omega) / s;
  const k2 = Math.sin(t * omega) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}

export function TechGlobe({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 640px)").matches;

    // Fibonacci sphere: an even spread of dots without a map download.
    const N = small ? 650 : 1200;
    const dots: Vec[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      dots.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    const ub = toVec(UB.lat, UB.lon);
    const arcs = DESTINATIONS.map((d, i) => ({
      to: toVec(d.lat, d.lon),
      offset: i / DESTINATIONS.length,
      speed: 0.14 + (i % 3) * 0.03,
    }));

    // Rotation that brings Ulaanbaatar to the front, with a little tilt.
    const baseYaw = Math.PI / 2 - (UB.lon * Math.PI) / 180;
    const tilt = 0.55;

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const rotate = (v: Vec, yaw: number): Vec => {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const x1 = v[0] * cy - v[2] * sy;
      const z1 = v[0] * sy + v[2] * cy;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const y2 = v[1] * ct - z1 * st;
      const z2 = v[1] * st + z1 * ct;
      return [x1, y2, z2];
    };

    let raf = 0;
    let visible = true;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const yaw = baseYaw + Math.sin(t * 0.12) * 0.55;
      const R = Math.min(w, h) * 0.42;
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      // Atmosphere glow
      const g = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.35);
      g.addColorStop(0, "rgba(37,99,235,0.10)");
      g.addColorStop(0.6, "rgba(6,182,212,0.06)");
      g.addColorStop(1, "rgba(6,182,212,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // Rim
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Dots — front hemisphere only, fading toward the rim.
      for (const d of dots) {
        const p = rotate(d, yaw);
        if (p[2] <= 0) continue;
        const a = 0.18 + p[2] * 0.72;
        ctx.fillStyle = `rgba(148,197,255,${a.toFixed(3)})`;
        const s = 0.9 + p[2] * 1.3;
        ctx.fillRect(cx + p[0] * R - s / 2, cy - p[1] * R - s / 2, s, s);
      }

      // Arcs from Ulaanbaatar
      for (const arc of arcs) {
        const steps = 48;
        const phase = reduce ? 0.75 : ((t * arc.speed + arc.offset) % 1.4);
        const head = Math.min(phase, 1);
        const tail = Math.max(0, phase - 0.45);
        if (head <= tail) continue;
        let prev: [number, number] | null = null;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          if (u < tail || u > head) {
            prev = null;
            continue;
          }
          const v = slerp(ub, arc.to, u);
          const lift = 1 + Math.sin(Math.PI * u) * 0.28;
          const p = rotate([v[0] * lift, v[1] * lift, v[2] * lift], yaw);
          const sx = cx + p[0] * R;
          const sy = cy - p[1] * R;
          if (p[2] < -0.15) {
            prev = null;
            continue;
          }
          if (prev) {
            const k = (u - tail) / Math.max(0.001, head - tail);
            ctx.strokeStyle = `rgba(34,211,238,${(0.15 + k * 0.85).toFixed(3)})`;
            ctx.lineWidth = 1.2 + k * 0.8;
            ctx.beginPath();
            ctx.moveTo(prev[0], prev[1]);
            ctx.lineTo(sx, sy);
            ctx.stroke();
          }
          prev = [sx, sy];
        }
        // Landing point
        if (phase >= 1 && phase < 1.3) {
          const p = rotate(arc.to, yaw);
          if (p[2] > 0) {
            const k = (phase - 1) / 0.3;
            ctx.strokeStyle = `rgba(34,211,238,${(1 - k).toFixed(3)})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(cx + p[0] * R, cy - p[1] * R, 2 + k * 10, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // Ulaanbaatar beacon
      const u = rotate(ub, yaw);
      if (u[2] > 0) {
        const ux = cx + u[0] * R;
        const uy = cy - u[1] * R;
        const pulse = reduce ? 0.5 : (t * 0.8) % 1;
        ctx.strokeStyle = `rgba(37,99,235,${(1 - pulse).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ux, uy, 4 + pulse * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(ux, uy, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.font = "600 11px ui-monospace, SFMono-Regular, Consolas, monospace";
        ctx.fillText("УЛААНБААТАР", ux + 10, uy - 8);
      }

      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was && !reduce) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
