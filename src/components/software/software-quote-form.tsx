"use client";

import { useState } from "react";
import { AlertCircle, Check, Loader2, Send } from "lucide-react";
import type { SoftwareVendor } from "@/data/software";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { LicenseItemsEditor } from "@/components/software/license-items-editor";
import { MsTenantFields, readMsTenant } from "@/components/software/ms-tenant-fields";
import { RequestProfileFields } from "@/components/software/request-profile-fields";
import type { RequestProfile } from "@/data/license-advisory";
import { ORG_TYPES, emptyItem, guideFor, itemGaps, itemsSummary, needsAzureOwner, needsMsTenant, pickerVendors, type RequestedItem } from "@/data/license-guide";

/** Turns a "?product=" prefill into a picker row when the guide knows it. */
function initialItem(vendor?: string, product?: string, seats?: number): RequestedItem {
  const item = { ...emptyItem(vendor ?? ""), qty: seats };
  const g = guideFor(vendor);
  if (!product) return item;
  if (g) {
    for (const f of g.families) {
      const ed = f.editions.find((e) => product.toLowerCase().includes(e.name.toLowerCase()));
      if (ed) return { ...item, vendorName: g.name, product: f.name, edition: ed.name };
    }
  }
  return { ...item, product };
}

/** A numbered block of the request — the form reads like a short brief, not one long column. */
function Section({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-3xl border border-white/10 bg-white/[0.015] p-5 sm:p-7">
      <legend className="sr-only">{title}</legend>
      <div className="mb-6 flex items-start gap-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-cyan font-mono text-sm font-bold text-white">
          {n}
        </span>
        <div>
          <div className="text-lg font-semibold">{title}</div>
          {hint && <p className="mt-0.5 text-sm text-muted-foreground">{hint}</p>}
        </div>
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </fieldset>
  );
}

const SELECT_CLASS =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm text-foreground outline-none transition-colors focus:border-accent";

export function SoftwareQuoteForm({
  vendor,
  categoryTitle,
  vendors,
  product,
  seats,
}: {
  vendor?: string;
  /** Prefill from a priced SKU the buyer was looking at. */
  product?: string;
  seats?: number;
  /**
   * A category link lands here with the need already named, so the textarea
   * starts as a sentence the visitor edits rather than an empty box.
   */
  categoryTitle?: string;
  vendors: SoftwareVendor[];
}) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  // Licence numbers are only meaningful for a renewal, so the field appears
  // when they say it is one rather than sitting there confusing new buyers.
  const [items, setItems] = useState<RequestedItem[]>(() => [initialItem(vendor, product, seats)]);
  const [showGaps, setShowGaps] = useState(false);
  const [profile, setProfile] = useState<RequestProfile>({});
  const hasRenewal = items.some((i) => i.purchase === "RENEWAL");
  const vendorOptions = pickerVendors(vendors.map((v) => ({ slug: v.slug, name: v.name })));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    // Every line must be priceable before it leaves — otherwise it would sit
    // with the distributor as "Microsoft 365, some users".
    if (items.some((i) => itemGaps(i).length > 0)) {
      setShowGaps(true);
      return;
    }
    setState("loading");
    const named = items.map((i) => ({
      ...i,
      vendorName: i.vendorName || vendorOptions.find((v) => v.slug === i.vendor)?.name || "",
    }));
    const fd = new FormData(form);
    const data = {
      ...Object.fromEntries([...fd.entries()].filter(([k]) => !k.startsWith("ms_"))),
      msTenant: needsMsTenant(named) ? readMsTenant(fd) : undefined,
      items: named,
      products: [itemsSummary(named), categoryTitle ? `(${categoryTitle})` : ""].filter(Boolean).join(" "),
      vendor: [...new Set(named.map((i) => i.vendor).filter((v) => v && v !== "other"))].join(","),
      seats: named.reduce((n, i) => n + (i.qty ?? 0), 0) || "",
      term: [...new Set(named.map((i) => i.model).filter(Boolean))].join(", "),
      purchaseType: named.every((i) => i.purchase === "RENEWAL") ? "RENEWAL" : hasRenewal ? "BOTH" : "NEW",
      requestProfile: profile,
    };
    try {
      const res = await fetch("/api/software-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setState("done");
        track("software_quote_submit");
        form.reset();
        setItems([emptyItem()]);
        setProfile({});
        setShowGaps(false);
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-accent/30 bg-accent/10 p-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-accent text-white">
          <Check className="size-7" />
        </div>
        <h3 className="text-xl font-semibold">Хүсэлт хүлээн авлаа</h3>
        <p className="text-muted-foreground">
          24 цагийн дотор албан ёсны үнийн саналыг и-мэйлээр илгээнэ.
        </p>
        <Button variant="outline" onClick={() => setState("idle")}>
          Дахин илгээх
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      {/* Honeypot: bots fill this, people never see it. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <Section n={1} title="Юу хэрэгтэй вэ?" hint="Бүтээгдэхүүн, хувилбар, тоо, хугацаа — дистрибьютор яг эдгээрээр үнэ гаргадаг.">
      <div className="flex flex-col gap-2">
        <Label>Ямар лиценз хэрэгтэй вэ? *</Label>
        <LicenseItemsEditor value={items} onChange={setItems} vendors={vendorOptions} showGaps={showGaps} />
        {showGaps && (
          <p className="flex items-center gap-2 text-sm text-warning">
            <AlertCircle className="size-4" /> Тэмдэглэсэн мэдээллийг бөглөнө үү — дистрибьютор яг энэ мэдээллээр үнэ гаргадаг.
          </p>
        )}
      </div>

      {needsMsTenant(items) && <MsTenantFields azure={needsAzureOwner(items)} />}

      {hasRenewal && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="existingLicense">Сунгах лицензийн дугаар, дуусах огноо *</Label>
          <Textarea
            id="existingLicense"
            name="existingLicense"
            required
            rows={2}
            placeholder="Сериал / гэрээний дугаар, жишээ: 1A2B-..., 2027-01-15-нд дуусна"
          />
        </div>
      )}

      </Section>

      <Section n={2} title="Таны орчин" hint="Заавал биш. Гэхдээ эдгээр нь танд хамгийн зөв, хэмнэлттэй хувилбарыг санал болгоход тусална.">
      <div className="flex flex-col gap-2">
        <Label htmlFor="orgType">Байгууллагын төрөл *</Label>
        <select id="orgType" name="orgType" required defaultValue="" className={SELECT_CLASS}>
          <option value="">Сонгох…</option>
          {ORG_TYPES.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground">Төрийн болон боловсролын байгууллагад тусгай үнэ байдаг.</p>
      </div>

        <RequestProfileFields
          vendors={items.map((i) => i.vendor).filter(Boolean)}
          value={profile}
          onChange={setProfile}
        />
      </Section>

      <Section n={3} title="Байгууллага, холбоо барих" hint="Албан ёсны үнийн саналыг энэ мэдээллээр гаргана.">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="company">Байгууллагын нэр *</Label>
          <Input id="company" name="company" required placeholder="Жишээ ХХК" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="regNumber">ТТД / регистр</Label>
          <Input id="regNumber" name="regNumber" placeholder="6123456" />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="contactName">Холбоо барих хүн *</Label>
          <Input id="contactName" name="contactName" required placeholder="Овог нэр" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="position">Албан тушаал</Label>
          <Input id="position" name="position" placeholder="Худалдан авалтын менежер" />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="phone">Утас *</Label>
          <Input id="phone" name="phone" required placeholder="+976 " />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">И-мэйл *</Label>
          <Input id="email" name="email" type="email" required placeholder="name@company.mn" />
        </div>
      </div>

      </Section>

      <Section n={4} title="Хугацаа ба худалдан авалтын хэлбэр">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="neededBy">Хэзээ шаардлагатай</Label>
          <select id="neededBy" name="neededBy" defaultValue="" className={SELECT_CLASS}>
            <option value="">Сонгох…</option>
            <option value="Яаралтай">Яаралтай</option>
            <option value="2 долоо хоногт">2 долоо хоногт</option>
            <option value="1 сарын дотор">1 сарын дотор</option>
            <option value="Төлөвлөгөөт">Төлөвлөгөөт</option>
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="procurement">Хэлбэр</Label>
          <select id="procurement" name="procurement" defaultValue="" className={SELECT_CLASS}>
            <option value="">Сонгох…</option>
            <option value="DIRECT">Шууд худалдан авалт</option>
            <option value="TENDER">Тендер</option>
            <option value="RESEARCH">Үнийн судалгаа</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="message">Нэмэлт тайлбар</Label>
        <Textarea id="message" name="message" rows={3} placeholder="Ашиглах зорилго, одоогийн программ, тусгай шаардлага…" />
      </div>

      </Section>

      <Button type="submit" variant="gradient" size="lg" disabled={state === "loading"}>
        {state === "loading" ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Илгээж байна…
          </>
        ) : (
          <>
            Хүсэлт илгээх <Send className="size-4" />
          </>
        )}
      </Button>

      {state === "error" && (
        <p className="flex items-center gap-2 text-sm text-error">
          <AlertCircle className="size-4" /> Алдаа гарлаа. Дахин оролдоно уу.
        </p>
      )}
    </form>
  );
}
