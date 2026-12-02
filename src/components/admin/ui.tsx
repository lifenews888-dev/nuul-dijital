import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const STATUS_MAP: Record<string, { label: string; variant: "default" | "accent" | "cyan" }> = {
  PUBLISHED: { label: "Нийтлэгдсэн", variant: "accent" },
  DRAFT: { label: "Ноорог", variant: "default" },
  SCHEDULED: { label: "Товлосон", variant: "cyan" },
  ARCHIVED: { label: "Архив", variant: "default" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] ?? STATUS_MAP.DRAFT;
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

export function AdminHeader({
  title,
  description,
  newHref,
  newLabel = "Шинээр нэмэх",
}: {
  title: string;
  description?: string;
  newHref?: string;
  newLabel?: string;
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/[0.06] pb-6 sm:flex-row sm:items-end">
      <div>
        <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
          <span className="size-1.5 rounded-full bg-accent-cyan" /> nuul admin
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {newHref && (
        <Link
          href={newHref}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-cyan px-5 text-sm font-semibold text-white shadow-lg shadow-accent/20 transition-opacity hover:opacity-90"
        >
          <Plus className="size-4" /> {newLabel}
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.015] p-12 text-center text-muted-foreground">
      {message}
      {!process.env.DATABASE_URL && (
        <p className="mt-2 text-xs">
          (DATABASE_URL тохируулагдаагүй байна — өгөгдлийн сан холбогдсоны дараа жагсаалт харагдана.)
        </p>
      )}
    </div>
  );
}

export function TableShell({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="admin-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.07] bg-white/[0.03] text-left font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              {head.map((h) => (
                <th key={h} className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">{children}</tbody>
        </table>
      </div>
    </div>
  );
}
