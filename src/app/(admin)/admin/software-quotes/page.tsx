import Link from "next/link";
import { loadQuoteViews, quoteViewLabel } from "@/lib/licensing/quote-views";
import { db } from "@/lib/db";
import { requireUser, safe } from "@/lib/admin";
import {
  setSoftwareQuoteStatus,
  deleteSoftwareQuote,
} from "@/app/(admin)/admin/actions";
import { AdminHeader, EmptyState, TableShell } from "@/components/admin/ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { StatusSelect } from "@/components/admin/status-select";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { STAGES, effectiveStage, stageLabel } from "@/lib/licensing/stages";
import { assessRequest } from "@/data/license-guide";

export const dynamic = "force-dynamic";

const STATUS = [
  { value: "NEW", label: "Шинэ" },
  { value: "CONTACTED", label: "Холбогдсон" },
  { value: "QUALIFIED", label: "Шалгарсан" },
  { value: "WON", label: "Хожсон" },
  { value: "LOST", label: "Алдсан" },
];

/**
 * Software licence enquiries from /software/request.
 *
 * The form has been writing to this table all along, but nothing read it: there
 * was no screen here, and the notification email is skipped whenever
 * RESEND_API_KEY is unset, which it is in production. An enquiry therefore
 * reached nobody. This is where they land now.
 */
export default async function AdminSoftwareQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string }>;
}) {
  await requireUser();
  const { stage: stageFilter } = await searchParams;
  const all = await safe(
    () => db.softwareQuote.findMany({ orderBy: { createdAt: "desc" } }),
    [] as Awaited<ReturnType<typeof db.softwareQuote.findMany>>
  );
  const quotes = stageFilter ? all.filter((q) => effectiveStage(q) === stageFilter) : all;
  const views = await loadQuoteViews(quotes.filter((q) => q.accessToken).map((q) => q.id));

  return (
    <div>
      <AdminHeader
        title="Лицензийн хүсэлт"
        description="Microsoft, Kaspersky, Adobe, Autodesk зэрэг лицензийн үнийн санал хүссэн байгууллагууд. Шатаар нь шүүж, дистрибьютороос үнэ авч санал илгээнэ."
      />
      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        <Link
          href="/admin/software-quotes"
          className={!stageFilter ? "rounded-full bg-accent px-3 py-1 text-white" : "rounded-full border border-white/10 px-3 py-1 text-muted-foreground"}
        >
          Бүгд ({all.length})
        </Link>
        {STAGES.map((st) => (
          <Link
            key={st.value}
            href={`/admin/software-quotes?stage=${st.value}`}
            className={stageFilter === st.value ? "rounded-full bg-accent px-3 py-1 text-white" : "rounded-full border border-white/10 px-3 py-1 text-muted-foreground"}
          >
            {st.label} ({all.filter((q) => effectiveStage(q) === st.value).length})
          </Link>
        ))}
      </div>
      {quotes.length === 0 ? (
        <EmptyState message="Лицензийн хүсэлт алга байна." />
      ) : (
        <TableShell
          head={["Байгууллага", "Холбоо барих", "Хүссэн зүйл", "Төлөв", "Огноо", ""]}
        >
          {quotes.map((q) => (
            <tr key={q.id} className="align-top hover:bg-white/[0.02]">
              <td className="px-4 py-3">
                <Link
                  href={`/admin/software-quotes/${q.id}`}
                  className="font-medium hover:text-accent hover:underline"
                >
                  {q.company}
                </Link>
                {q.regNumber && (
                  <div className="text-sm text-muted-foreground">ТТД: {q.regNumber}</div>
                )}
                <div className="mt-1 text-xs text-muted-foreground">{stageLabel(effectiveStage(q))}</div>
                {!["QUOTED", "WON", "LOST"].includes(effectiveStage(q)) &&
                  (assessRequest(q).ready ? (
                    <div className="mt-1 text-xs text-success">✓ Бүтээгдэхүүн тодорхой</div>
                  ) : (
                    <div className="mt-1 text-xs text-warning">⚠ {assessRequest(q).questions.length} зүйл тодруулах</div>
                  ))}
                {q.quoteNumber && (
                  <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2 py-0.5 text-xs text-accent">
                    {q.source === "chat" ? "AI чат" : "Автомат санал"} · {q.quoteNumber}
                    {q.totalMnt ? ` · ${q.totalMnt.toLocaleString("mn-MN")}₮` : ""}
                  </div>
                )}
                {q.accessToken && (
                  <div className={views.has(q.id) ? "mt-1 text-xs text-success" : "mt-1 text-xs text-muted-foreground"}>
                    {quoteViewLabel(views.get(q.id))}
                  </div>
                )}
              </td>

              <td className="px-4 py-3">
                <div className="font-medium">{q.contactName}</div>
                {/* Mail and phone links: the point of this screen is to reply,
                    so make replying one tap rather than a copy-paste. */}
                <a
                  href={`mailto:${q.email}`}
                  className="block break-all text-sm text-accent hover:underline"
                >
                  {q.email}
                </a>
                <a
                  href={`tel:${q.phone}`}
                  className="block text-sm text-muted-foreground hover:text-foreground"
                >
                  {q.phone}
                </a>
              </td>

              <td className="max-w-sm px-4 py-3">
                <div className="mb-1.5 flex flex-wrap gap-1.5">
                  {q.vendor && <Badge variant="accent">{q.vendor}</Badge>}
                  {q.purchaseType && (
                    <Badge>
                      {{ NEW: "Шинэ", RENEWAL: "Сунгалт", BOTH: "Шинэ + сунгалт" }[
                        q.purchaseType
                      ] ?? q.purchaseType}
                    </Badge>
                  )}
                  {/* A tender has a deadline and needs sealed paperwork, so it
                      should be visible without opening the row. */}
                  {q.procurement === "TENDER" && <Badge variant="accent">Тендер</Badge>}
                </div>
                <div className="text-sm">{q.products}</div>
                {(q.seats || q.term) && (
                  <div className="mt-1 text-sm text-muted-foreground">
                    {[q.seats ? `${q.seats} хэрэглэгч` : null, q.term]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                )}
                {q.message && (
                  <div className="mt-2 border-l border-white/10 pl-3 text-sm text-muted-foreground">
                    {q.message}
                  </div>
                )}
              </td>

              <td className="px-4 py-3">
                <StatusSelect
                  action={setSoftwareQuoteStatus}
                  id={q.id}
                  value={q.status}
                  options={STATUS}
                />
              </td>

              <td className="px-4 py-3 text-muted-foreground">{formatDate(q.createdAt)}</td>

              <td className="px-4 py-3">
                <DeleteButton action={deleteSoftwareQuote} id={q.id} />
              </td>
            </tr>
          ))}
        </TableShell>
      )}
    </div>
  );
}
