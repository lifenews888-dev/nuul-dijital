import Link from "next/link";
import { requirePermission } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { getInboxItems, INBOX_KIND_LABELS, type InboxKind } from "@/lib/admin-inbox";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Ulaanbaatar wall-clock time, HH:MM. */
function ubTime(iso: string) {
  const d = new Date(new Date(iso).getTime() + 8 * 3600_000);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

export default async function AdminInboxPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  await requirePermission("leads", "read");
  const { kind } = await searchParams;
  const all = await getInboxItems({ limit: 200, days: 30 });
  const items = kind ? all.filter((i) => i.kind === kind) : all;

  const kinds = Object.keys(INBOX_KIND_LABELS).filter((k) => all.some((i) => i.kind === k)) as InboxKind[];
  const byDay = new Map<string, typeof items>();
  for (const i of items) {
    const day = formatDate(i.at);
    byDay.set(day, [...(byDay.get(day) ?? []), i]);
  }

  return (
    <div>
      <AdminHeader
        title="Ирсэн бүх хүсэлт"
        description="Сүүлийн 30 хоногт сайтаар ирсэн бүх зүйл нэг дор: маягт, захиалга, лицензийн хүсэлт, MONT болон харилцагчийн хариу, дэмжлэгийн тикет, AI чат."
      />

      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        <Link
          href="/admin/inbox"
          className={!kind ? "rounded-full bg-accent px-3 py-1 text-white" : "rounded-full border border-white/10 px-3 py-1 text-muted-foreground hover:text-foreground"}
        >
          Бүгд ({all.length})
        </Link>
        {kinds.map((k) => (
          <Link
            key={k}
            href={`/admin/inbox?kind=${k}`}
            className={kind === k ? "rounded-full bg-accent px-3 py-1 text-white" : "rounded-full border border-white/10 px-3 py-1 text-muted-foreground hover:text-foreground"}
          >
            {INBOX_KIND_LABELS[k]} ({all.filter((i) => i.kind === k).length})
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-card p-8 text-center text-muted-foreground">Сүүлийн 30 хоногт хүсэлт ирээгүй.</p>
      ) : (
        <div className="space-y-6">
          {[...byDay.entries()].map(([day, list]) => (
            <section key={day}>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{day}</h2>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-card">
                {list.map((i) => (
                  <Link key={i.key} href={i.href} className="flex items-start gap-4 border-b border-white/5 px-4 py-3 last:border-0 hover:bg-white/5">
                    <span className="w-12 shrink-0 pt-0.5 text-xs tabular-nums text-muted-foreground">{ubTime(i.at)}</span>
                    <div className="min-w-0 flex-1">
                      <div className={cn("text-[11px] font-semibold uppercase tracking-wide", i.urgent ? "text-red-400" : "text-accent")}>{i.label}</div>
                      <div className="truncate font-medium">{i.title}</div>
                      {i.detail && <div className="truncate text-sm text-muted-foreground">{i.detail}</div>}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
