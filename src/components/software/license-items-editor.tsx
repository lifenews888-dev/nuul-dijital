"use client";

import { useState } from "react";
import { Lightbulb, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { emptyItem, guideFor, itemGaps, type RequestedItem } from "@/data/license-guide";

const SELECT =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-foreground outline-none transition-colors focus:border-accent";

type VendorOption = { slug: string; name: string };


/**
 * One row per licence: vendor → product → edition → licence model → quantity.
 * For the vendors in the guide every choice is a list, so a request reaches
 * the distributor as an exact SKU-level line; other vendors get free text.
 * "Not sure" opens a one-question helper that picks the edition.
 */
export function LicenseItemsEditor({
  value,
  onChange,
  vendors,
  showGaps = false,
  internal = false,
}: {
  value: RequestedItem[];
  onChange: (items: RequestedItem[]) => void;
  vendors: VendorOption[];
  /** Highlight what is still missing (after a submit attempt). */
  showGaps?: boolean;
  /** Admin view: also show MONT's "check before quoting" notes. */
  internal?: boolean;
}) {
  const [helpOpen, setHelpOpen] = useState<number | null>(null);
  const set = (i: number, patch: Partial<RequestedItem>) =>
    onChange(value.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));

  return (
    <div className="flex flex-col gap-4">
      {value.map((item, i) => {
        const g = guideFor(item.vendor);
        const fam = g?.families.find((f) => f.name === item.product);
        const edition = fam?.editions.find((e) => e.name === item.edition);
        const unit = fam?.unit ?? g?.unit ?? "лиценз";
        const gaps = showGaps ? itemGaps(item) : [];
        return (
          <div key={i} className={cn("rounded-2xl border bg-white/[0.02] p-4", gaps.length ? "border-warning/40" : "border-white/10")}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold">Лиценз {i + 1}</span>
              {value.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange(value.filter((_, idx) => idx !== i))}
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-error"
                >
                  <Trash2 className="size-3.5" /> Хасах
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>Үйлдвэрлэгч *</Label>
                <select
                  className={SELECT}
                  value={item.vendor}
                  onChange={(e) => {
                    const v = e.target.value;
                    const name = v === "other" ? "" : vendors.find((x) => x.slug === v)?.name ?? v;
                    set(i, { vendor: v, vendorName: name, product: "", edition: "", model: "" });
                  }}
                >
                  <option value="">Сонгох…</option>
                  {vendors.map((v) => (
                    <option key={v.slug} value={v.slug}>{v.name}</option>
                  ))}
                  <option value="other">Бусад</option>
                </select>
              </div>

              {g ? (
                <div className="flex flex-col gap-1.5">
                  <Label>Бүтээгдэхүүн *</Label>
                  <select
                    className={SELECT}
                    value={item.product}
                    onChange={(e) => set(i, { product: e.target.value, edition: "", model: "" })}
                  >
                    <option value="">Сонгох…</option>
                    {g.families.map((f) => (
                      <option key={f.name} value={f.name}>{f.name}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  <Label>Бүтээгдэхүүний бүтэн нэр *</Label>
                  <Input
                    value={item.product}
                    onChange={(e) => set(i, { product: e.target.value })}
                    placeholder="Жишээ: Acronis Cyber Protect Standard Workstation"
                  />
                </div>
              )}

              {g && fam && (
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <Label>Хувилбар *</Label>
                  <select className={SELECT} value={item.edition} onChange={(e) => set(i, { edition: e.target.value })}>
                    <option value="">Сонгох…</option>
                    {fam.editions.map((ed) => (
                      <option key={ed.name} value={ed.name}>{ed.name}</option>
                    ))}
                  </select>
                  {edition?.hint && <p className="text-xs text-muted-foreground">{edition.hint}</p>}
                  {edition?.sectors && <p className="text-xs text-muted-foreground/70">Тохирох салбар: {edition.sectors}</p>}
                  {fam.question && !item.edition && (
                    <p className="text-xs text-accent-cyan">Сонгохоос өмнө бодох: {fam.question}</p>
                  )}
                  {internal && fam.watch && <p className="text-xs text-warning">Үнийн санал гаргахад шалгах: {fam.watch}</p>}
                </div>
              )}
              {!g && item.vendor && (
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <Label>Хувилбар / багц</Label>
                  <Input value={item.edition} onChange={(e) => set(i, { edition: e.target.value })} placeholder="Standard, Advanced, Enterprise…" />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <Label>Лицензийн хэлбэр, хугацаа *</Label>
                <select className={SELECT} value={item.model} onChange={(e) => set(i, { model: e.target.value })}>
                  <option value="">Сонгох…</option>
                  {(fam?.models ?? ["1 жил", "3 жил", "Сар бүр", "Байнгын (нэг удаагийн) лиценз"]).map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label>Тоо ({unit}) *</Label>
                  <Input
                    type="number"
                    min={1}
                    value={item.qty ?? ""}
                    onChange={(e) => set(i, { qty: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="10"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>Төрөл</Label>
                  <select className={SELECT} value={item.purchase ?? "NEW"} onChange={(e) => set(i, { purchase: e.target.value })}>
                    <option value="NEW">Шинэ</option>
                    <option value="RENEWAL">Сунгалт</option>
                  </select>
                </div>
              </div>

              {fam?.unit?.includes("цөм") && (
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <Label>Серверийн мэдээлэл *</Label>
                  <Input
                    value={item.note ?? ""}
                    onChange={(e) => set(i, { note: e.target.value })}
                    placeholder="Жишээ: 2 процессор × 16 цөм, 3 виртуал машин"
                  />
                </div>
              )}
            </div>

            {g?.need && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setHelpOpen(helpOpen === i ? null : i)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                >
                  <Lightbulb className="size-3.5" /> Аль хувилбар тохирохыг мэдэхгүй байна
                </button>
                {helpOpen === i && (
                  <div className="mt-2 rounded-xl border border-accent/20 bg-accent/5 p-3">
                    <p className="mb-2 text-sm font-medium">{g.need.question}</p>
                    <div className="flex flex-col gap-1.5">
                      {g.need.options.map((o) => (
                        <button
                          key={o.label}
                          type="button"
                          onClick={() => {
                            set(i, { product: o.family, edition: o.edition, model: "" });
                            setHelpOpen(null);
                          }}
                          className="rounded-lg border border-white/10 px-3 py-2 text-left text-sm hover:border-accent"
                        >
                          {o.label} <span className="text-muted-foreground">→ {o.edition}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {gaps.length > 0 && (
              <ul className="mt-3 list-disc space-y-0.5 pl-5 text-xs text-warning">
                {gaps.map((gap) => <li key={gap}>{gap}</li>)}
              </ul>
            )}
          </div>
        );
      })}

      {value.length < 20 && (
        <button
          type="button"
          onClick={() => onChange([...value, emptyItem(value[value.length - 1]?.vendor ?? "")])}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-accent hover:underline"
        >
          <Plus className="size-4" /> Өөр лиценз нэмэх
        </button>
      )}
    </div>
  );
}

