"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  BUDGET_OPTIONS,
  DEPLOYMENT_OPTIONS,
  DOCUMENT_OPTIONS,
  playbookFor,
  type CollectQuestion,
  type RequestProfile,
} from "@/data/license-advisory";

const SELECT =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm text-foreground outline-none transition-colors focus:border-accent";

function Chips({ options, value, onChange }: { options: string[]; value?: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(value === o ? "" : o)}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
            value === o ? "border-accent bg-accent/15 text-white" : "border-white/10 text-muted-foreground hover:border-white/25 hover:text-foreground"
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Question({ q, value, onChange }: { q: CollectQuestion; value?: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{q.label}</Label>
      {q.type === "yesno" || (q.type === "select" && (q.options?.length ?? 0) <= 5) ? (
        <Chips options={q.options ?? ["Тийм", "Үгүй"]} value={value} onChange={onChange} />
      ) : q.type === "select" ? (
        <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={SELECT}>
          <option value="">Сонгох…</option>
          {q.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <Input
          type={q.type === "number" ? "number" : "text"}
          min={q.type === "number" ? 0 : undefined}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {q.hint && <p className="text-xs text-muted-foreground">{q.hint}</p>}
    </div>
  );
}

/**
 * The environment half of a licence request: what the buyer runs today and
 * how they buy, plus a few vendor-specific questions for each vendor in the
 * request. Everything here is optional — it shortens the back-and-forth, it
 * never blocks a submission.
 */
export function RequestProfileFields({
  vendors,
  value,
  onChange,
}: {
  /** Vendor slugs present in the requested lines. */
  vendors: string[];
  value: RequestProfile;
  onChange: (p: RequestProfile) => void;
}) {
  const set = (patch: Partial<RequestProfile>) => onChange({ ...value, ...patch });
  const setAnswer = (slug: string, key: string, v: string) =>
    onChange({ ...value, vendor: { ...(value.vendor ?? {}), [slug]: { ...(value.vendor?.[slug] ?? {}), [key]: v } } });
  const books = [...new Set(vendors)].map((s) => playbookFor(s)).filter(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="pf-employees">Нийт ажилтны тоо</Label>
          <Input
            id="pf-employees"
            type="number"
            min={1}
            value={value.employees ?? ""}
            onChange={(e) => set({ employees: e.target.value ? Number(e.target.value) : undefined })}
            placeholder="Жишээ: 45"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pf-current">Одоо ашиглаж буй программ / лиценз</Label>
          <Input
            id="pf-current"
            value={value.current ?? ""}
            onChange={(e) => set({ current: e.target.value })}
            placeholder="Жишээ: Office 2016, ESET, лицензгүй AutoCAD…"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Байршуулалт</Label>
        <Chips options={DEPLOYMENT_OPTIONS} value={value.deployment} onChange={(v) => set({ deployment: v })} />
      </div>

      {books.map((pb) => (
        <div key={pb!.slug} className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-semibold">{pb!.name}-ийн тухай хэдэн асуулт</span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">зөв хувилбар сонгоход</span>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {pb!.collect.map((q) => (
              <div key={q.key} className={q.type === "select" || q.type === "yesno" ? "sm:col-span-2" : ""}>
                <Question q={q} value={value.vendor?.[pb!.slug]?.[q.key]} onChange={(v) => setAnswer(pb!.slug, q.key, v)} />
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="pf-budget">Төсвийн хүрээ</Label>
          <select id="pf-budget" value={value.budget ?? ""} onChange={(e) => set({ budget: e.target.value })} className={SELECT}>
            <option value="">Сонгох…</option>
            {BUDGET_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Суулгалт, тохиргооны тусламж хэрэгтэй юу?</Label>
          <Chips options={["Тийм", "Үгүй"]} value={value.setupHelp} onChange={(v) => set({ setupHelp: v })} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Ямар баримт шаардлагатай вэ?</Label>
        <div className="flex flex-wrap gap-2">
          {DOCUMENT_OPTIONS.map((d) => {
            const on = value.documents?.includes(d);
            return (
              <button
                key={d}
                type="button"
                onClick={() =>
                  set({ documents: on ? (value.documents ?? []).filter((x) => x !== d) : [...(value.documents ?? []), d] })
                }
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  on ? "border-accent-cyan bg-accent-cyan/10 text-white" : "border-white/10 text-muted-foreground hover:border-white/25 hover:text-foreground"
                )}
              >
                {on ? "✓ " : ""}
                {d}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
