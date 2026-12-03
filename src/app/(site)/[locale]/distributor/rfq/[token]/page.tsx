import { notFound } from "next/navigation";
import { ThreadView } from "@/components/licensing/thread-view";
import { db } from "@/lib/db";
import { idFromDistributorToken } from "@/lib/licensing/clarify";
import { rfqReference } from "@/lib/licensing/rfq";
import { questionsForDistributor, readThread } from "@/lib/licensing/rfq-thread";
import { DistributorReply } from "@/components/software/distributor-reply";
import { guideFor, orgTypeLabel, type RequestedItem } from "@/data/license-guide";
import { formatDate } from "@/lib/utils";
import { termLabel } from "@/lib/licensing/price";
import { requestedTerms } from "@/lib/licensing/requested-term";
import { endUserForDistributor, scrubForDistributor, threadForDistributor } from "@/lib/licensing/end-user";

export const dynamic = "force-dynamic";
export const metadata = { title: "RFQ — Нүүл Дижитал", robots: { index: false, follow: false } };

/** "Microsoft 365 Business Premium", not "Microsoft Microsoft 365 Business Premium". */
function lineName(r: RequestedItem): string {
  const vendor = guideFor(r.vendor)?.name ?? r.vendorName ?? "";
  const product = r.edition || r.product || "";
  return product.toLowerCase().startsWith(vendor.toLowerCase()) ? product : [vendor, product].filter(Boolean).join(" ");
}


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
  // Company confidential: the distributor sees what is being bought, not by whom.
  const endUser = endUserForDistributor(q);
  const scrub = (t: string | null | undefined) => scrubForDistributor(t, q);
  const thread = threadForDistributor(readThread(q)).map((m) => (m.from === "customer" ? { ...m, text: scrub(m.text) } : m));
  const ourQuestions = questionsForDistributor(q).map((m) => m.text);
  const closed = ["QUOTED", "WON", "LOST"].includes(q.stage ?? "");
  // The distributor picks the term their price is for — never prefilled from
  // the request, so a yearly price can't go out labelled "1 сар".
  const asked = requestedTerms(q);
  const askedLabel = (i: number) => {
    const m = asked[i] ?? asked[0];
    return m == null ? "тодорхойгүй" : termLabel(m);
  };
  const initial = items.length
    ? items.map((r, n) => ({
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
        termMonths: "" as const,
        asked: askedLabel(n),
        cost: "" as const,
        currency: "USD" as const,
      }))
    : [{ name: q.products.slice(0, 200), seats: q.seats ?? 1, termMonths: "" as const, asked: askedLabel(0), cost: "" as const, currency: "USD" as const }];

  return (
    <section className="container-wide py-28">
      <div className="mx-auto max-w-4xl">
        <div className="mb-2 text-sm text-muted-foreground">Нүүл Дижитал ХХК · дилерийн код D000165</div>
        <h1 className="text-3xl font-bold tracking-tight">Үнийн хүсэлт {rfqReference(q)}</h1>
        <p className="mt-1 text-muted-foreground">
          Эцсийн хэрэглэгч: {endUser.name}
          {endUser.regNumber ? ` (ТТД ${endUser.regNumber})` : ""}
          {!endUser.masked && q.orgType ? ` · ${orgTypeLabel(q.orgType)}` : ""} · {formatDate(q.createdAt)}
        </p>

        <div className="mt-6 rounded-2xl border border-fg/10 bg-card p-6 text-sm">
          {items.length ? (
            <table className="w-full">
              <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr><th className="py-2 pr-3">Бүтээгдэхүүн</th><th className="py-2 pr-3">Хэлбэр</th><th className="py-2 pr-3 text-right">Тоо</th><th className="py-2">Төрөл</th></tr>
              </thead>
              <tbody className="divide-y divide-fg/5">
                {items.map((r, n) => (
                  <tr key={n}>
                    <td className="py-2 pr-3 font-medium">{lineName(r)}{r.note ? <div className="text-xs text-muted-foreground">{scrub(r.note)}</div> : null}</td>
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
            <div className="mt-4 space-y-2 border-t border-fg/10 pt-4">
              {q.existingLicense && <div><span className="text-muted-foreground">Одоогийн лиценз:</span> {scrub(q.existingLicense)}</div>}
              {q.message && <div className="whitespace-pre-line"><span className="text-muted-foreground">Хэрэглэгчийн тайлбар:</span> {scrub(q.message)}</div>}
            </div>
          )}
        </div>

        {thread.length > 0 && (
          <div className="mt-6 space-y-3">
            <ThreadView thread={thread} perspective="distributor" />
          </div>
        )}

        <div className="mt-8">
          {closed ? (
            <div className="rounded-2xl border border-fg/10 bg-card p-6 text-sm text-muted-foreground">Энэ хүсэлтийн үнийн санал аль хэдийн илгээгдсэн. Баярлалаа.</div>
          ) : (
            <DistributorReply token={token} initial={initial} questions={ourQuestions} />
          )}
        </div>
      </div>
    </section>
  );
}
