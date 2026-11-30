/**
 * Жинхэнэ `next build` — dev серверийг ХӨНДӨХГҮЙ.
 *
 * `tsc`, `lint`, unit тест гурвуулаа webpack ажиллуулдаггүй. Клиент
 * бүрэлдэхүүн `node:crypto` импортлох зэрэг алдаа тэднээс мултарч,
 * зөвхөн үйлдвэрлэлийн build дээр илэрдэг (2026-11-30-нд яг ингэж
 * болсон). Энэ нь түүнийг ЛОКАЛД барина.
 *
 * `.next-check` нь тусдаа хавтас тул ажиллаж буй `next dev`-ийн
 * `.next`-ийг эвдэхгүй.
 */
import { spawnSync } from "node:child_process";

const run = spawnSync("pnpm", ["exec", "next", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NEXT_DIST_DIR: ".next-check" },
});

process.exit(run.status ?? 1);
