import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { idFromDistributorToken } from "@/lib/licensing/clarify";
import { rfqReference } from "@/lib/licensing/rfq";
import { readThread } from "@/lib/licensing/rfq-thread";
import { DistributorReply } from "@/components/software/distributor-reply";
import { guideFor, orgTypeLabel, type RequestedItem } from "@/data/license-guide";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "RFQ — Нүүл Дижитал", robots: { index: false, follow: false } };

/** "Microsoft 365 Business Premium", not "Microsoft Microsoft 365 Business Premium". */
function lineName(r: RequestedItem): string {
  const vendor = guideFor(r.vendor)?.name ?? r.vendorName ?? "";
  const product = r.edition || r.product || "";
  return product.toLowerCase().startsWith(vendor.toLowerCase()) ? product : [vendor, product].filter(Boolean).join(" ");
}

const WHO = { distributor: "MONT", customer: "Эцсийн хэрэглэгч", nuul: "Нүүл Дижитал" } as const;

/** Distributor's reply page — reached only through the signed link in the RFQ email. */
export default async function DistributorRfqPage({ params }: { params: Promise<{ token: string }> }) {
  const { token: raw } = await params;
  const token = decodeURIComponent(raw);
  const id = idFromDistributorToken(token);
  if (!id) notFound();
  const q = await db.softwareQuote.findUnique({ where: { id } }).catch(() => null);
  if (!q) notFound();

  const all = Array.isArray(q.requestedItems) ? (q.requestedItems as unknown as RequestedItem[]) : [];
  // Everything the buyer asked for: a Microsoft/Kaspersky line reaches MONT
  // only when the admin chose to ask (portal price missing, volume discount).
  const items = all;
  const thread = readThread(q);
  const closed = ["QUOTED", "WON", "LOST"].includes(q.stage ?? "");
  const months = (m?: string) => (m?.includes("3 жил") ? 36 : m?.includes("2 жил") ? 24 : m?.includes("Сар") ? 1 : 12);
  const initial = items.length
    ? items.map((r) => ({
        name: [
          (r.edition || r.product || "").toLowerCase().startsWith((guideFor(r.vendor)?.name ?? r.vendorName ?? "").toLowerCase())
            ? ""
            : guideFor(r.vendor)?.name ?? r.vendorName,
          r.edition || r.product,
          r.model?.includes("Байнгын") ? "(байнгын лиценз)" : "",
        ]
          .filter(Boolean)
          .join(" ")
          .slice(0, 200),
        seats: r.qty ?? 1,
        termMonths: months(r.model),
        cost: "" as const,
        currency: "USD" as const,
      }))
    : [{ name: q.products.slice(0, 200), seats: q.seats ?? 1, termMonths: months(q.term ?? undefined), cost: "" as const, currency: "USD" as const }];

  return (
    <section className="container-wide py-28">
      <div className="mx-auto max-w-4xl">
        <div className="mb-2 text-sm text-muted-foreground">Нүүл Дижитал ХХК · дилерийн код D000165</div>
        <h1 className="text-3xl font-bold tracking-tight">Үнийн хүсэлт {rfqReference(q)}</h1>
        <p className="mt-1 text-muted-foreground">
          Эцсийн хэрэглэгч: {q.company}
          {q.regNumber ? ` (ТТД ${q.regNumber})` : ""}
          {q.orgType ? ` · ${orgTypeLabel(q.orgType)}` : ""} · {formatDate(q.createdAt)}
        </p>

        <div className="mt-6 rounded-2xl border border-white/10 bg-card p-6 text-sm">
          {items.length ? (
            <table className="w-full">
              <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr><th className="py-2 pr-3">Бүтээгдэхүүн</th><th className="py-2 pr-3">Хэлбэр</th><th className="py-2 pr-3 text-right">Тоо</th><th className="py-2">Төрөл</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((r, n) => (
                  <tr key={n}>
                    <td className="py-2 pr-3 font-medium">{lineName(r)}{r.note ? <div className="text-xs text-muted-foreground">{r.note}</div> : null}</td>
                    <td className="py-2 pr-3">{r.model}</td>
                    <td className="py-2 pr-3 text-right">{r.qty}</td>
                    <td className="py-2">{r.purchase === "RENEWAL" ? "Сунгалт" : "Шинэ"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div>
              <div className="font-medium">{q.products}</div>
              <div className="mt-1 text-muted-foreground">
                {q.vendor ? `Үйлдвэрлэгч: ${q.vendor} · ` : ""}
                {q.seats ? `${q.seats} хэрэглэгч · ` : ""}
                {q.term ?? ""}
              </div>
            </div>
          )}
          {(q.existingLicense || q.message) && (
            <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
              {q.existingLicense && <div><span className="text-muted-foreground">Одоогийн лиценз:</span> {q.existingLicense}</div>}
              {q.message && <div className="whitespace-pre-line"><span className="text-muted-foreground">Хэрэглэгчийн тайлбар:</span> {q.message}</div>}
            </div>
          )}
        </div>

        {thread.length > 0 && (
          <div className="mt-6 space-y-3">
            {thread.map((m, i) => (
              <div key={i} className={`rounded-2xl border p-4 text-sm ${m.from === "customer" ? "border-accent/30 bg-accent/5" : "border-white/10 bg-card"}`}>
                <div className="mb-1 text-xs text-muted-foreground">{WHO[m.from]}{m.to === "nuul" ? " → Нүүл Дижитал" : m.from === "nuul" && m.to === "customer" ? " → Эцсийн хэрэглэгч" : ""} · {formatDate(m.at)}</div>
                <div className="whitespace-pre-line">{m.text}</div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8">
          {closed ? (
            <div className="rounded-2xl border border-white/10 bg-card p-6 text-sm text-muted-foreground">Энэ хүсэлтийн үнийн санал аль хэдийн илгээгдсэн. Баярлалаа.</div>
          ) : (
            <DistributorReply token={token} initial={initial} />
          )}
        </div>
      </div>
    </section>
  );
}
