"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Check, FileText, Loader2, Minus, Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LicenseCheckoutSheet } from "@/components/software/license-checkout-sheet";
import type { LicenseOffer } from "@/lib/licensing/catalog";
import { formatMnt, termLabel } from "@/lib/licensing/price";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { microsoftTerms } from "@/lib/licensing/microsoft-terms";

/**
 * Pick a SKU, set the seat count, see the price — then buy it now or take a
 * numbered quotation away. Everything a buyer used to wait a day for.
 *
 * Deep-linkable: ?sku=…&seats=… preselects (the AI assistant and the price list
 * link here that way). Read from window rather than useSearchParams so the
 * vendor page can stay statically rendered.
 */
export function LicenseConfigurator({ offers, vendorName }: { offers: LicenseOffer[]; vendorName: string }) {
  const router = useRouter();
  const first = offers.find((o) => o.featured) ?? offers[0];
  const [sku, setSku] = useState(first?.sku ?? "");
  const [seats, setSeats] = useState(first?.minSeats ?? 1);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const wanted = q.get("sku");
    const n = Number(q.get("seats"));
    if (wanted && offers.some((o) => o.sku === wanted)) setSku(wanted);
    if (Number.isFinite(n) && n > 0) setSeats(Math.round(n));
    if (wanted) document.getElementById("buy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [offers]);

  const offer = useMemo(() => offers.find((o) => o.sku === sku) ?? first, [offers, sku, first]);
  if (!offer) return null;

  const clamped = Math.min(Math.max(seats, offer.minSeats), offer.maxSeats);
  const total = offer.unitMnt != null ? offer.unitMnt * clamped : null;
  const title = offer.edition ? `${offer.name} ${offer.edition}` : offer.name;

  return (
    <div id="buy" className="scroll-mt-28 rounded-3xl border border-accent/25 bg-accent/[0.05] p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Шууд үнэ</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">{vendorName} — сонгоод захиал</h2>
        </div>
        <p className="text-xs text-muted-foreground">Эцсийн үнэ, нэг хэрэглэгч / хугацаанд</p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {offers.map((o) => {
          const active = o.sku === offer.sku;
          return (
            <button
              key={o.sku}
              type="button"
              onClick={() => {
                setSku(o.sku);
                setSeats((s) => Math.min(Math.max(s, o.minSeats), o.maxSeats));
              }}
              className={cn(
                "flex flex-col items-start gap-1 rounded-2xl border px-4 py-3 text-left transition-colors",
                active ? "border-accent bg-accent/10" : "border-white/10 bg-card hover:border-white/25"
              )}
              aria-pressed={active}
            >
              <span className="flex w-full items-start justify-between gap-2">
                <span className="flex items-center gap-2.5">
                  {o.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={o.image} alt="" className="size-9 shrink-0 rounded-lg object-cover" loading="lazy" />
                  )}
                  <span className="text-sm font-semibold">{o.edition ? `${o.name} ${o.edition}` : o.name}</span>
                </span>
                {active && <Check className="size-4 shrink-0 text-accent" />}
              </span>
              <span className="text-sm text-muted-foreground">
                {o.unitMnt != null ? (
                  <>
                    <span className="font-semibold text-foreground">{formatMnt(o.unitMnt)}</span> / {termLabel(o.termMonths)}
                  </>
                ) : (
                  "Үнийн санал авна"
                )}
              </span>
            </button>
          );
        })}
      </div>

      {offer.description && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{offer.description}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-5">
        <div>
          <span className="mb-1.5 block text-xs text-muted-foreground">Хэрэглэгч / төхөөрөмжийн тоо</span>
          <div className="inline-flex items-center rounded-xl border border-white/10 bg-card">
            <button
              type="button"
              className="flex size-10 items-center justify-center disabled:opacity-40"
              onClick={() => setSeats(Math.max(offer.minSeats, clamped - 1))}
              disabled={clamped <= offer.minSeats}
              aria-label="Хасах"
            >
              <Minus className="size-4" />
            </button>
            <input
              type="number"
              inputMode="numeric"
              min={offer.minSeats}
              max={offer.maxSeats}
              value={clamped}
              onChange={(e) => setSeats(Number(e.target.value) || offer.minSeats)}
              className="h-10 w-16 bg-transparent text-center text-sm font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
              aria-label="Тоо ширхэг"
            />
            <button
              type="button"
              className="flex size-10 items-center justify-center disabled:opacity-40"
              onClick={() => setSeats(Math.min(offer.maxSeats, clamped + 1))}
              disabled={clamped >= offer.maxSeats}
              aria-label="Нэмэх"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>
        <div>
          <span className="mb-1.5 block text-xs text-muted-foreground">Нийт · {termLabel(offer.termMonths)}</span>
          <span className="text-3xl font-bold text-accent">{total != null ? formatMnt(total) : "—"}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {offer.instantBuy && total != null ? (
          <Button
            variant="gradient"
            size="lg"
            onClick={() => {
              track("license_buy_click", { sku: offer.sku, seats: clamped });
              setCheckoutOpen(true);
            }}
          >
            <ShoppingCart className="size-4" /> Одоо худалдан авах
          </Button>
        ) : null}
        <Button
          variant={offer.instantBuy && total != null ? "outline" : "gradient"}
          size="lg"
          onClick={() => {
            if (total == null) {
              router.push(`/software/request?vendor=${offer.vendorSlug}&product=${encodeURIComponent(title)}&seats=${clamped}`);
              return;
            }
            setQuoteOpen((v) => !v);
          }}
        >
          <FileText className="size-4" /> {total != null ? "Албан үнийн санал (PDF) авах" : "Үнийн санал хүсэх"}
        </Button>
      </div>

      {quoteOpen && total != null && (
        <InstantQuoteForm sku={offer.sku} seats={clamped} onDone={(url) => router.push(url)} />
      )}

      <LicenseCheckoutSheet
        open={checkoutOpen}
        sku={offer.sku}
        productName={title}
        seats={clamped}
        termMonths={offer.termMonths}
        totalMnt={total ?? 0}
        microsoftTerms={microsoftTerms([{ vendorSlug: offer.vendorSlug, termMonths: offer.termMonths }])}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}

function InstantQuoteForm({ sku, seats, onDone }: { sku: string; seats: number; onDone: (url: string) => void }) {
  const [f, setF] = useState({ company: "", regNumber: "", contactName: "", email: "", phone: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/software/instant-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, regNumber: f.regNumber || undefined, items: [{ sku, seats }] }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.message ?? "Үнийн санал үүсгэж чадсангүй. Талбаруудаа шалгана уу.");
        return;
      }
      track("license_instant_quote", { sku, seats });
      onDone(data.url);
    } catch {
      setError("Үнийн санал үүсгэж чадсангүй");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-card p-5 sm:grid-cols-2">
      <p className="text-sm text-muted-foreground sm:col-span-2">
        Дугаартай, хугацаатай албан үнийн санал шууд үүсэж, имэйлээр очно. Нягтлан, худалдан авалтын хэсэгтээ дамжуулж болно.
      </p>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="iq-company">Байгууллагын нэр *</Label>
        <Input id="iq-company" required minLength={2} value={f.company} onChange={up("company")} autoComplete="organization" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="iq-reg">ТТД</Label>
        <Input id="iq-reg" inputMode="numeric" value={f.regNumber} onChange={up("regNumber")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="iq-name">Холбоо барих хүн *</Label>
        <Input id="iq-name" required minLength={2} value={f.contactName} onChange={up("contactName")} autoComplete="name" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="iq-email">Имэйл *</Label>
        <Input id="iq-email" type="email" required value={f.email} onChange={up("email")} autoComplete="email" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="iq-phone">Утас *</Label>
        <Input id="iq-phone" type="tel" required minLength={6} value={f.phone} onChange={up("phone")} autoComplete="tel" />
      </div>
      <input tabIndex={-1} aria-hidden className="hidden" value={f.website} onChange={up("website")} name="website" autoComplete="off" />
      {error && (
        <p className="text-sm text-red-400 sm:col-span-2" role="alert">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" variant="gradient" disabled={busy}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : "Үнийн санал үүсгэх"}
        </Button>
      </div>
    </form>
  );
}
