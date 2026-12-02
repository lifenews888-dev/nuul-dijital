import Link from "next/link";
import {
  FileText,
  FolderKanban,
  Inbox,
  CalendarCheck,
  ClipboardList,
  ArrowRight,
  ArrowUpRight,
  Database,
  Globe,
  Server,
  KeyRound,
  Mail,
  LifeBuoy,
  BadgeDollarSign,
  Settings,
  ExternalLink,
  CheckCircle2,
  Plus,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireUser, safe } from "@/lib/admin";
import { cn } from "@/lib/utils";
import { DOMAIN_ORDER_STATUS_LABELS } from "@/lib/domains/order-status";
import { formatDate } from "@/lib/utils";
import type { DomainOrderStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const user = await requireUser();
  const dbConnected = Boolean(process.env.DATABASE_URL);

  const [posts, projects, leads, briefs, contacts, meetings, domainQueue, serviceQueue, recentDomainOrders, recentLeads, postsByStatus, recentActivity, softwareQuotes, support] =
    await Promise.all([
      safe(() => db.post.count(), 0),
      safe(() => db.project.count(), 0),
      safe(() => db.lead.count(), 0),
      safe(() => db.projectBrief.count({ where: { status: "NEW" } }), 0),
      safe(() => db.contactMessage.count({ where: { read: false } }), 0),
      safe(() => db.meeting.count({ where: { status: "REQUESTED" } }), 0),
      safe(
        () => db.domainOrder.count({ where: { status: { in: ["PAID", "FULFILLING"] } } }),
        0
      ),
      safe(
        () => db.serviceOrder.count({ where: { status: { in: ["PAID", "FULFILLING"] } } }),
        0
      ),
      safe(
        () =>
          db.domainOrder.findMany({
            where: { status: { in: ["PAID", "FULFILLING", "PENDING_PAYMENT"] } },
            orderBy: { createdAt: "desc" },
            take: 5,
            select: { id: true, orderNumber: true, domainName: true, status: true, createdAt: true },
          }),
        [] as { id: string; orderNumber: string; domainName: string; status: string; createdAt: Date }[]
      ),
      safe(
        () => db.lead.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
        [] as Awaited<ReturnType<typeof db.lead.findMany>>
      ),
      safe(
        () => db.post.groupBy({ by: ["status"], _count: { _all: true } }),
        [] as { status: string; _count: { _all: number } }[]
      ),
      safe(
        () => db.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
        [] as Awaited<ReturnType<typeof db.activityLog.findMany>>
      ),
      safe(() => db.softwareQuote.count({ where: { status: "NEW" } }), 0),
      safe(() => db.supportTicket.count({ where: { status: "NEW" } }), 0),
    ]);

  const statusCount = (s: string) =>
    postsByStatus.find((x) => x.status === s)?._count._all ?? 0;

  // What is waiting for a person, most urgent first. These are the numbers
  // the owner opens the admin for; content counts sit lower down.
  const queue = [
    { label: "Лицензийн хүсэлт", value: softwareQuotes, icon: KeyRound, href: "/admin/software-quotes", tone: "cyan" },
    { label: "Төслийн хүсэлт", value: briefs, icon: ClipboardList, href: "/admin/briefs", tone: "blue" },
    { label: "Төлөгдсөн захиалга", value: domainQueue + serviceQueue, icon: Server, href: "/admin/services/orders?status=PAID", tone: "green" },
    { label: "Уншаагүй зурвас", value: contacts, icon: Mail, href: "/admin/contacts", tone: "violet" },
    { label: "Уулзалтын хүсэлт", value: meetings, icon: CalendarCheck, href: "/admin/meetings", tone: "amber" },
    { label: "Дэмжлэгийн хүсэлт", value: support, icon: LifeBuoy, href: "/admin/support", tone: "rose" },
  ] as const;
  const waiting = queue.reduce((n, q) => n + q.value, 0);

  const toneClass: Record<string, string> = {
    cyan: "from-accent-cyan/25 text-accent-cyan",
    blue: "from-accent/30 text-[#60A5FA]",
    green: "from-success/25 text-success",
    violet: "from-[#8B5CF6]/25 text-[#A78BFA]",
    amber: "from-warning/25 text-warning",
    rose: "from-error/25 text-[#F87171]",
  };

  const content = [
    { label: "Нийтлэл", value: posts, icon: FileText, href: "/admin/posts" },
    { label: "Төслүүд", value: projects, icon: FolderKanban, href: "/admin/projects" },
    { label: "Нийт лид", value: leads, icon: Inbox, href: "/admin/leads" },
    { label: "Домэйн бүртгэл", value: domainQueue, icon: Globe, href: "/admin/domains/orders?status=PAID" },
  ];

  const quick = [
    { label: "Лицензийн үнэ", href: "/admin/catalogue/licenses", icon: BadgeDollarSign },
    { label: "Шинэ төсөл (портфолио)", href: "/admin/projects/new", icon: Plus },
    { label: "Үнэлгээний тариф", href: "/admin/catalogue/estimate-rates", icon: ClipboardList },
    { label: "Тохиргоо, сошиал", href: "/admin/settings", icon: Settings },
  ];

  const statusBreakdown = [
    { label: "Нийтлэгдсэн", value: statusCount("PUBLISHED"), color: "bg-accent" },
    { label: "Ноорог", value: statusCount("DRAFT"), color: "bg-muted-foreground" },
    { label: "Товлосон", value: statusCount("SCHEDULED"), color: "bg-accent-cyan" },
    { label: "Архив", value: statusCount("ARCHIVED"), color: "bg-white/20" },
  ];

  // Ulaanbaatar time decides the greeting, whatever the server's clock zone.
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Ulaanbaatar" }).format(new Date())
  );
  const greeting = hour < 11 ? "Өглөөний мэнд" : hour < 18 ? "Өдрийн мэнд" : "Оройн мэнд";
  const today = new Intl.DateTimeFormat("mn-MN", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Ulaanbaatar",
  }).format(new Date());
  const firstName = (user?.name || "").trim().split(/\s+/).pop();

  return (
    <div>
      {/* Hero strip */}
      <div className="admin-card relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-accent/25 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-24 right-40 size-56 rounded-full bg-accent-cyan/15 blur-[80px]" />
        <div className="pointer-events-none absolute inset-0 bg-grid-dark [background-size:36px_36px] opacity-40 [mask-image:linear-gradient(to_left,black,transparent_70%)]" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{today}</div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {greeting}
              {firstName ? `, ${firstName}` : ""} 👋
            </h1>
            <p className="mt-2 text-muted-foreground">
              {waiting > 0 ? (
                <>
                  Танд <span className="font-semibold text-white">{waiting}</span> ажил хүлээгдэж байна.
                </>
              ) : (
                <span className="inline-flex items-center gap-2 text-success">
                  <CheckCircle2 className="size-4" /> Бүх хүсэлт шийдэгдсэн байна.
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/inbox"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-cyan px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-opacity hover:opacity-90"
            >
              Ирсэн хүсэлтүүд <ArrowRight className="size-4" />
            </Link>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium hover:bg-white/10"
            >
              <ExternalLink className="size-4" /> Сайт
            </a>
          </div>
        </div>
      </div>

      {!dbConnected && (
        <div className="mt-6 flex items-start gap-4 rounded-2xl border border-warning/30 bg-warning/10 p-5">
          <Database className="mt-0.5 size-6 shrink-0 text-warning" />
          <div>
            <h2 className="font-semibold text-foreground">Өгөгдлийн сан холбогдоогүй байна</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Бүх тоо, жагсаалт хоосон харагдаж байгаа нь <code className="text-foreground">DATABASE_URL</code>{" "}
              тохируулагдаагүйтэй холбоотой. Контент үүсгэх, лид хадгалахын тулд PostgreSQL (Neon/Supabase)
              холбоод дахин deploy хийх шаардлагатай. Холболтын дараа энэ самбар бодит өгөгдлөөр дүүрнэ.
            </p>
          </div>
        </div>
      )}

      {/* Waiting queue */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {queue.map((q) => (
          <Link
            key={q.label}
            href={q.href}
            className={cn(
              "admin-card group relative overflow-hidden p-5 transition-all hover:-translate-y-0.5 hover:border-white/20",
              q.value === 0 && "opacity-70"
            )}
          >
            <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b to-transparent opacity-60", toneClass[q.tone])} />
            <div className="relative flex items-start justify-between">
              <span className={cn("flex size-10 items-center justify-center rounded-xl bg-white/[0.06] ring-1 ring-white/10", toneClass[q.tone])}>
                <q.icon className="size-5" />
              </span>
              <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <div className="relative mt-5 flex items-end justify-between">
              <div>
                <div className="font-mono text-4xl font-bold tabular-nums">{q.value}</div>
                <div className="mt-1 text-sm text-muted-foreground">{q.label}</div>
              </div>
              {q.value > 0 && (
                <span className="rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white/80">
                  хүлээгдэж буй
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions + content counts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.3fr] [&>*]:min-w-0">
        <div className="admin-card p-5">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Шуурхай үйлдэл</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {quick.map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-sm transition-colors hover:border-accent/40 hover:bg-accent/[0.06]"
              >
                <a.icon className="size-4 shrink-0 text-accent-cyan" />
                <span className="truncate">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="admin-card p-5">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Сайтын агуулга</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {content.map((c) => (
              <Link key={c.label} href={c.href} className="group rounded-xl p-2 transition-colors hover:bg-white/[0.03]">
                <c.icon className="size-4 text-muted-foreground group-hover:text-accent-cyan" />
                <div className="mt-2 text-2xl font-bold tabular-nums">{c.value}</div>
                <div className="text-xs text-muted-foreground">{c.label}</div>
              </Link>
            ))}
          </div>
          <div className="mt-4 flex h-1.5 overflow-hidden rounded-full bg-white/5">
            {statusBreakdown.map((sb) =>
              sb.value > 0 ? (
                <span key={sb.label} className={sb.color} style={{ flexGrow: sb.value }} title={`${sb.label}: ${sb.value}`} />
              ) : null
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            {statusBreakdown.map((sb) => (
              <span key={sb.label} className="inline-flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${sb.color}`} /> {sb.label} {sb.value}
              </span>
            ))}
          </div>
        </div>
      </div>

      {recentDomainOrders.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Домэйн захиалга</h2>
            <Link href="/admin/domains/orders" className="text-sm text-accent hover:underline">
              Бүгдийг үзэх
            </Link>
          </div>
          <div className="admin-card mt-4 overflow-hidden">
            <ul className="divide-y divide-white/5">
              {recentDomainOrders.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/admin/domains/orders/${o.id}`}
                    className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-white/[0.02]"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-mono text-sm">{o.orderNumber}</div>
                      <div className="truncate text-sm text-muted-foreground">{o.domainName}</div>
                    </div>
                    <div className="shrink-0 text-right text-xs text-muted-foreground">
                      <div>{DOMAIN_ORDER_STATUS_LABELS[o.status as DomainOrderStatus] ?? o.status}</div>
                      <time>{formatDate(o.createdAt)}</time>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        {/* Recent activity */}
        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Сүүлийн үйл ажиллагаа</h2>
            <Link href="/admin/activity" className="text-sm text-accent hover:underline">
              Бүгдийг үзэх
            </Link>
          </div>
          <div className="admin-card mt-4 overflow-hidden">
            {recentActivity.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground">Бүртгэл алга байна.</div>
            ) : (
              <ul className="divide-y divide-white/5">
                {recentActivity.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-4 p-4">
                    <div className="min-w-0">
                      <div className="truncate text-sm">{a.summary}</div>
                      <div className="truncate text-xs text-muted-foreground">{a.userEmail ?? "—"}</div>
                    </div>
                    <time className="shrink-0 text-xs text-muted-foreground">{formatDate(a.createdAt)}</time>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recent leads */}
        <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Сүүлийн лидүүд</h2>
          <Link href="/admin/leads" className="text-sm text-accent hover:underline">
            Бүгдийг үзэх
          </Link>
        </div>
        <div className="admin-card mt-4 overflow-hidden">
          {recentLeads.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              Лид алга байна.
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {recentLeads.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <div className="truncate font-medium">{l.name}</div>
                    <div className="truncate text-sm text-muted-foreground">
                      {l.email} · {l.services.join(", ")}
                    </div>
                  </div>
                  <div className="shrink-0 text-right text-xs text-muted-foreground">
                    <div>{l.budget ?? "—"}</div>
                    <time>{formatDate(l.createdAt)}</time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
