"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ClipboardPaste, Loader2, Plus, Send, Trash2 } from "lucide-react";
import { adminRecordDistributorEmail, previewDistributorQuote, sendDistributorQuote } from "@/app/(admin)/admin/software-quotes/actions";
import { parseMontQuote } from "@/lib/licensing/mont-quote-parse";
import type { DistributorLine, PricedLine } from "@/lib/licensing/rfq";
import { listCheckMessage } from "@/data/list-prices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SELECT =
  "h-10 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-foreground outline-none focus:border-accent";

const fmt = (n: number | null) => (n == null ? "—" : `${n.toLocaleString("mn-MN")}₮`);

/**
 * The distributor answered with a price: type their cost per line, see what we
 * sell it for (FX buffer, margin and VAT applied), send the quotation.
 */
export function DistributorPriceForm({
  quoteId,
  initial,
  vendorSlug,
  vendors,
}: {
  quoteId: string;
  initial: DistributorLine[];
  vendorSlug: string;
  vendors: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const [lines, setLines] = useState<DistributorLine[]>(
    initial.length ? initial : [{ name: "", seats: 1, termMonths: 12, cost: 0, currency: "USD", marginPct: null }]
  );
  const [priced, setPriced] = useState<PricedLine[]>([]);
  const [vendor, setVendor] = useState(vendorSlug);
  const [saveAsSku, setSaveAsSku] = useState(false);
  const [feePct, setFeePct] = useState<number>(0);
  const [distValid, setDistValid] = useState<string>("");
  const [paste, setPaste] = useState("");
  const [pasteInfo, setPasteInfo] = useState<{ notes: string[]; warnings: string[] } | null>(null);
  const withFee = (ls: DistributorLine[]) => ls.map((l) => ({ ...l, feePct: feePct > 0 ? feePct : null }));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  // Re-price as the admin types, debounced.
  useEffect(() => {
    const t = setTimeout(() => {
      previewDistributorQuote(withFee(lines), vendor).then(setPriced).catch(() => setPriced([]));
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, vendor, feePct]);

  /** MONT replied by email with their own table: read it into the lines. */
  const importPaste = () => {
    const r = parseMontQuote(paste);
    if (!r.lines.length) {
      setPasteInfo({ notes: [], warnings: r.warnings });
      return;
    }
    setLines(
      r.lines.map((l) => ({
        name: l.name,
        seats: l.seats,
        termMonths: l.termMonths,
        cost: l.cost,
        currency: "USD" as const,
        marginPct: null,
        partNumber: l.partNumber,
      }))
    );
    if (r.validUntil) setDistValid(r.validUntil);
    const notes = r.lines.map((l) => `${l.partNumber}: ${l.termNote}`);
    if (r.serviceFeePct) notes.push(`Хүснэгтэд «Service fee ${r.serviceFeePct}%» мөр байна — МОНТ хураамж авсан бол доорх «Дистрибьюторын хураамж»-д оруулна.`);
    if (r.taxIncluded) notes.push("Үнэ НӨАТ/гаалийн татвартай — манай татварын нэмэгдэл 0% тул давхар татвар орохгүй.");
    if (r.validUntil) notes.push(`МОНТ-ын үнэ ${r.validUntil} хүртэл хүчинтэй — манай санал үүнээс хэтрэхгүй.`);
    setPasteInfo({ notes, warnings: r.warnings });
    const summary = r.lines
      .map((l) => `• ${l.partNumber} ${l.name} × ${l.seats} — $${l.cost} (${l.termNote})`)
      .join("\n");
    adminRecordDistributorEmail(quoteId, summary).catch(() => undefined);
  };

  const up = (i: number, patch: Partial<DistributorLine>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const total = priced.reduce((s, p) => s + (p.amountMnt ?? 0), 0);
  const unpriced = priced.length !== lines.filter((l) => l.name && l.cost > 0).length || priced.some((p) => p.unitMnt == null);

  return (
    <div className="space-y-4 rounded-2xl border border-accent/25 bg-accent/[0.04] p-6">
      <div>
        <h2 className="text-lg font-semibold">Дистрибьюторын үнэ → харилцагчид санал</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          MONT TECH-ээс ирсэн <strong>нэг хэрэглэгчийн дилерийн үнийг</strong> оруулна. Ханшийн нэмэгдэл, ашиг, татварын нэмэгдэл автоматаар нэмэгдэнэ.
        </p>
      </div>

      <div className="space-y-2 rounded-xl border border-white/10 bg-card p-3">
        <label className="text-sm font-medium">МОНТ имэйлээр хүснэгт ирүүлсэн бол — хүснэгтийг хуулж энд тавина</label>
        <textarea
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          rows={3}
          placeholder="Part number · Item name · Q-ty · Нэгжийн үнэ · Нийт дүн…"
          className="w-full rounded-lg border border-white/10 bg-transparent p-2 font-mono text-xs outline-none focus:border-accent"
        />
        <Button type="button" variant="outline" size="sm" disabled={!paste.trim()} onClick={importPaste}>
          <ClipboardPaste className="size-4" /> Уншиж мөр болгох
        </Button>
        {pasteInfo && (
          <ul className="space-y-1 text-xs">
            {pasteInfo.notes.map((n) => (
              <li key={n} className="text-muted-foreground">• {n}</li>
            ))}
            {pasteInfo.warnings.map((w) => (
              <li key={w} className="text-warning">⚠ {w}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-3">
        {lines.map((l, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-white/10 bg-card p-3 sm:grid-cols-[2fr_5rem_6rem_7rem_5.5rem_5rem_auto] sm:items-center">
            <Input placeholder="Бүтээгдэхүүн (Adobe Creative Cloud Pro)" value={l.name} onChange={(e) => up(i, { name: e.target.value })} />
            <Input type="number" min={1} title="Тоо" value={l.seats} onChange={(e) => up(i, { seats: Number(e.target.value) })} />
            <select className={SELECT} value={l.termMonths} onChange={(e) => up(i, { termMonths: Number(e.target.value) })}>
              <option value={12}>1 жил</option>
              <option value={1}>1 сар</option>
              <option value={24}>2 жил</option>
              <option value={36}>3 жил</option>
              <option value={0}>Байнгын</option>
            </select>
            <Input type="number" step="0.01" min={0} placeholder="Өртөг" value={l.cost || ""} onChange={(e) => up(i, { cost: Number(e.target.value) })} />
            <select className={SELECT} value={l.currency} onChange={(e) => up(i, { currency: e.target.value as "USD" | "MNT" })}>
              <option value="USD">USD</option>
              <option value="MNT">₮</option>
            </select>
            <Input
              type="number"
              step="0.1"
              placeholder="Ашиг %"
              title="Хоосон бол ерөнхий ашиг"
              value={l.marginPct ?? ""}
              onChange={(e) => up(i, { marginPct: e.target.value === "" ? null : Number(e.target.value) })}
            />
            <button
              type="button"
              aria-label="Мөр устгах"
              className="flex size-10 items-center justify-center rounded-lg border border-white/10 text-muted-foreground hover:text-red-300"
              onClick={() => setLines((ls) => (ls.length > 1 ? ls.filter((_, j) => j !== i) : ls))}
            >
              <Trash2 className="size-4" />
            </button>
            <div className="text-xs text-muted-foreground sm:col-span-7">
              {l.partNumber && <span className="mr-2 font-mono text-[11px] text-fg/50">{l.partNumber}</span>}
              Худалдах үнэ: <strong className="text-foreground">{fmt(priced[i]?.unitMnt ?? null)}</strong> / хэрэглэгч ·
              мөрийн дүн <strong className="text-foreground">{fmt(priced[i]?.amountMnt ?? null)}</strong>
              {priced[i]?.list && (
                <div
                  className={
                    priced[i].list!.status === "over"
                      ? "mt-1 text-red-400"
                      : priced[i].list!.status === "thin"
                        ? "mt-1 text-warning"
                        : "mt-1 text-success"
                  }
                >
                  {listCheckMessage(priced[i].list!)}
                </div>
              )}
            </div>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setLines((ls) => [...ls, { name: "", seats: 1, termMonths: 12, cost: 0, currency: "USD", marginPct: null }])}
        >
          <Plus className="size-4" /> Мөр нэмэх
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-white/10 pt-4">
        <label className="flex items-center gap-2 text-sm">
          Үйлдвэрлэгч
          <select className={SELECT} value={vendor} onChange={(e) => setVendor(e.target.value)}>
            {vendors.map((v) => (
              <option key={v.slug} value={v.slug}>
                {v.name}
              </option>
            ))}
            <option value="other">Бусад</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm" title="МОНТ-ын «Service fee» — өртөг дээр нэмэгдэнэ">
          Дистрибьюторын хураамж %
          <Input
            type="number"
            step="0.1"
            min={0}
            max={20}
            className="w-20"
            value={feePct || ""}
            onChange={(e) => setFeePct(Number(e.target.value) || 0)}
          />
        </label>
        <label className="flex items-center gap-2 text-sm" title="Манай санал энэ огнооноос хэтрэхгүй">
          МОНТ-ын үнэ хүчинтэй
          <Input type="date" className="w-40" value={distValid} onChange={(e) => setDistValid(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={saveAsSku} onChange={(e) => setSaveAsSku(e.target.checked)} className="accent-accent" />
          Каталогт хадгалах (дараагийн хүнд шууд үнэ гарна)
        </label>
        <div className="ml-auto text-right">
          <div className="text-xs text-muted-foreground">Нийт</div>
          <div className="text-2xl font-bold text-accent">{fmt(total || null)}</div>
        </div>
      </div>

      {msg && <p className={msg.ok ? "text-sm text-emerald-300" : "text-sm text-red-300"}>{msg.text}</p>}

      <Button
        type="button"
        variant="gradient"
        disabled={pending || unpriced || total <= 0}
        onClick={() =>
          start(async () => {
            setMsg(null);
            const r = await sendDistributorQuote(quoteId, withFee(lines), {
              saveAsSku,
              vendorSlug: vendor,
              distributorValidUntil: distValid || null,
            });
            if (r.ok) {
              setMsg({ ok: true, text: `Үнийн санал ${r.quoteNumber ?? ""} харилцагчид илгээгдлээ.` });
              router.refresh();
            } else setMsg({ ok: false, text: r.error });
          })
        }
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Харилцагчид үнийн санал илгээх
      </Button>
    </div>
  );
}
