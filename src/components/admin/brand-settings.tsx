"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Layers, Loader2, Plus, Share2, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { saveBrandSettings } from "@/app/(admin)/admin/actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SOCIAL_NETWORKS } from "@/components/admin/social-links-field";
import type { OwnPlatform } from "@/lib/brand-settings";

/**
 * Social profiles (footer) and own platforms (homepage proof) in one card.
 * A network left empty simply does not show on the site.
 */
export function BrandSettingsForm({
  social,
  platforms: initialPlatforms,
}: {
  social: Record<string, string>;
  platforms: OwnPlatform[];
}) {
  const router = useRouter();
  const [links, setLinks] = useState<Record<string, string>>(() =>
    Object.fromEntries(SOCIAL_NETWORKS.map((n) => [n.key, social[n.key] ?? ""]))
  );
  const [platforms, setPlatforms] = useState<OwnPlatform[]>(initialPlatforms);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const fd = new FormData();
      const filled = Object.fromEntries(Object.entries(links).filter(([, v]) => v.trim()));
      fd.set("socialLinks", JSON.stringify(filled));
      fd.set("ownPlatforms", JSON.stringify(platforms.filter((p) => p.name.trim())));
      await saveBrandSettings(fd);
      setSaved(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const updatePlatform = (i: number, patch: Partial<OwnPlatform>) =>
    setPlatforms((list) => list.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
  const move = (i: number, dir: -1 | 1) =>
    setPlatforms((list) => {
      const j = i + dir;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <form onSubmit={onSubmit} className="admin-card max-w-3xl p-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
          <Share2 className="size-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">Сошиал хаягууд</h2>
          <p className="text-sm text-muted-foreground">
            Сайтын доод хэсэгт дүрсээр харагдана. Хоосон үлдээсэн сүлжээ сайт дээр гарахгүй.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {SOCIAL_NETWORKS.map((n) => (
          <label key={n.key} className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-muted-foreground">
              <n.icon className="size-4" />
            </span>
            <Input
              value={links[n.key] ?? ""}
              onChange={(e) => setLinks((prev) => ({ ...prev, [n.key]: e.target.value }))}
              placeholder={n.placeholder}
              aria-label={n.label}
              type="url"
            />
          </label>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
        <div className="flex size-10 items-center justify-center rounded-xl bg-accent-cyan/10 text-accent-cyan">
          <Layers className="size-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">Бидний бүтээсэн платформууд</h2>
          <p className="text-sm text-muted-foreground">
            Нүүр хуудсанд “Өөрсдөө бүтээж, ажиллуулж буй” гэсэн нотолгоо болж харагдана.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        {platforms.map((p, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:grid-cols-[1fr_1.6fr_1.2fr_auto]">
            <Input value={p.name} onChange={(e) => updatePlatform(i, { name: e.target.value })} placeholder="Нэр" aria-label="Нэр" />
            <Input
              value={p.description}
              onChange={(e) => updatePlatform(i, { description: e.target.value })}
              placeholder="Товч тайлбар"
              aria-label="Тайлбар"
            />
            <Input
              value={p.url ?? ""}
              onChange={(e) => updatePlatform(i, { url: e.target.value })}
              placeholder="https://… (заавал биш)"
              aria-label="Холбоос"
              type="url"
            />
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => move(i, -1)} className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-white/5" aria-label="Дээш">
                <ArrowUp className="size-4" />
              </button>
              <button type="button" onClick={() => move(i, 1)} className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-white/5" aria-label="Доош">
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setPlatforms((list) => list.filter((_, idx) => idx !== i))}
                className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-error/10 hover:text-error"
                aria-label="Устгах"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setPlatforms((list) => [...list, { name: "", description: "" }])}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 py-2.5 text-sm text-muted-foreground hover:border-accent/40 hover:text-foreground"
        >
          <Plus className="size-4" /> Платформ нэмэх
        </button>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" /> : <Check className="size-4" />}
          Хадгалах
        </Button>
        {saved && <span className="text-sm text-success">Хадгалагдлаа — сайт дээр шууд шинэчлэгдэнэ.</span>}
      </div>
    </form>
  );
}
