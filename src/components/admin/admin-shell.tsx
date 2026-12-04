"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SEEN_COOKIE_PREFIX } from "@/lib/admin-seen";
import { signOut } from "next-auth/react";
import {
  BookOpen,
  LayoutDashboard,
  Mail,
  Calculator,
  ChevronDown,
  FileText,
  FileStack,
  Briefcase,
  FolderKanban,
  Quote,
  Users,
  UserCog,
  HelpCircle,
  BarChart3,
  Gem,
  Workflow,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  CalendarCheck,
  ClipboardList,
  Bot,
  LifeBuoy,
  Globe,
  Server,
  Tags,
  Sparkles,
  AppWindow,
  History,
  Settings,
  Menu,
  LogOut,
  BadgeDollarSign,
  Gauge,
  BellRing,
  ExternalLink,
  Presentation,
} from "lucide-react";
import { InboxBell, useAdminInbox } from "@/components/admin/inbox-bell";
import { LogoMark } from "@/components/shared/logo";
import { ROLE_LABELS, visibleSections, type Role } from "@/lib/rbac";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  section: keyof ReturnType<typeof visibleSections>;
  /** Key into the badge counts (new / waiting items) */
  badge?: string;
};

type NavGroup = { title?: string; collapsible?: boolean; items: NavItem[] };

/*
 * Grouped by what the admin is doing, not by database table:
 * answer customers → fulfil what was paid → set prices → edit the site.
 */
const GROUPS: NavGroup[] = [
  {
    items: [{ href: "/admin", label: "Хяналтын самбар", icon: LayoutDashboard, exact: true, section: "dashboard" }],
  },
  {
    title: "Хүсэлт ба борлуулалт",
    items: [
      { href: "/admin/inbox", label: "Ирсэн бүх хүсэлт", icon: BellRing, section: "leads", badge: "inbox" },
      { href: "/admin/briefs", label: "Төслийн хүсэлт", icon: ClipboardList, section: "leads", badge: "briefs" },
      { href: "/admin/software-quotes", label: "Лицензийн хүсэлт", icon: KeyRound, section: "leads", badge: "softwareQuotes" },
      { href: "/admin/leads", label: "Үнийн санал хүсэлт", icon: Inbox, section: "leads", badge: "leads" },
      { href: "/admin/contacts", label: "Холбоо барих зурвас", icon: Mail, section: "leads", badge: "contacts" },
      { href: "/admin/meetings", label: "Уулзалт", icon: CalendarCheck, section: "leads", badge: "meetings" },
      { href: "/admin/chats", label: "AI чатын яриа", icon: Bot, section: "leads" },
      { href: "/admin/licensing", label: "Лицензийн автоматжуулалт", icon: Gauge, section: "leads", exact: true },
      { href: "/admin/licensing/guide", label: "Борлуулалтын гарын авлага", icon: BookOpen, section: "leads" },
      { href: "/admin/presentations", label: "Танилцуулга (PPT)", icon: Presentation, section: "leads" },
      { href: "/admin/licensing/knowledge", label: "Лицензийн мэдлэгийн сан", icon: BookOpen, section: "leads" },
      { href: "/admin/licensing/mcd", label: "MCD (Microsoft) заавар", icon: BookOpen, section: "leads" },
      { href: "/admin/licensing/confidential", label: "Байгууллагын нууц", icon: BookOpen, section: "leads" },
    ],
  },
  {
    title: "Захиалга ба дэмжлэг",
    items: [
      { href: "/admin/services/orders", label: "Үйлчилгээ, лицензийн захиалга", icon: Server, section: "domains", badge: "serviceOrders" },
      { href: "/admin/domains/orders", label: "Домэйн захиалга", icon: Globe, section: "domains", badge: "domainOrders" },
      { href: "/admin/support", label: "Дэмжлэгийн хүсэлт", icon: LifeBuoy, section: "leads", badge: "support" },
    ],
  },
  {
    title: "Бүтээгдэхүүн ба үнэ",
    items: [
      { href: "/admin/catalogue/estimate-rates", label: "Төслийн үнэлгээний тариф", icon: Calculator, section: "settings" },
      { href: "/admin/catalogue/licenses", label: "Лицензийн үнэ (SKU)", icon: BadgeDollarSign, section: "content" },
      { href: "/admin/catalogue/software", label: "Программ хангамж", icon: AppWindow, section: "content" },
      { href: "/admin/catalogue/categories", label: "Программын ангилал", icon: Tags, section: "content" },
      { href: "/admin/catalogue/services", label: "Үйлчилгээнүүд", icon: Sparkles, section: "content" },
      { href: "/admin/domains/pricing", label: "Домэйны үнэ (TLD)", icon: Tags, section: "domainsManage" },
    ],
  },
  {
    title: "Сайтын агуулга",
    collapsible: true,
    items: [
      { href: "/admin/pages", label: "Хуудаснууд", icon: FileStack, section: "content" },
      { href: "/admin/posts", label: "Нийтлэл", icon: FileText, section: "content" },
      { href: "/admin/projects", label: "Төслүүд (портфолио)", icon: FolderKanban, section: "content" },
      { href: "/admin/case-studies", label: "Кейс судалгаа", icon: Briefcase, section: "content" },
      { href: "/admin/testimonials", label: "Харилцагчийн сэтгэгдэл", icon: Quote, section: "testimonials" },
      { href: "/admin/team", label: "Баг", icon: UserCog, section: "team" },
      { href: "/admin/faqs", label: "Түгээмэл асуулт", icon: HelpCircle, section: "faqs" },
      { href: "/admin/stats", label: "Нүүрний тоо баримт", icon: BarChart3, section: "site" },
      { href: "/admin/values", label: "Үнэт зүйлс", icon: Gem, section: "site" },
      { href: "/admin/process", label: "Ажлын явц", icon: Workflow, section: "site" },
      { href: "/admin/careers", label: "Ажлын байр", icon: Users, section: "jobs" },
      { href: "/admin/media", label: "Медиа сан", icon: ImageIcon, section: "media" },
    ],
  },
  {
    title: "Систем",
    items: [
      { href: "/admin/activity", label: "Үйлдлийн түүх", icon: History, section: "activity" },
      { href: "/admin/settings", label: "Тохиргоо", icon: Settings, section: "settings" },
    ],
  },
];

const isActive = (item: NavItem, pathname: string) =>
  item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");

export function AdminShell({
  children,
  user,
  counts = {},
}: {
  children: React.ReactNode;
  user: { name?: string | null; email?: string | null; role?: string };
  counts?: Record<string, number>;
}) {
  const pathname = usePathname();
  const sections = visibleSections(user.role);
  const groups = GROUPS.map((g) => ({ ...g, items: g.items.filter((item) => sections[item.section]) })).filter(
    (g) => g.items.length > 0
  );
  const contentActive = groups.some((g) => g.collapsible && g.items.some((i) => isActive(i, pathname)));
  const [contentOpen, setContentOpen] = useState(contentActive);
  useEffect(() => {
    if (contentActive) setContentOpen(true);
  }, [contentActive]);
  const roleLabel = ROLE_LABELS[(user.role as Role) ?? "USER"] ?? user.role;
  const [open, setOpen] = useState(false);
  const inbox = useAdminInbox();
  const allCounts = { ...counts, inbox: inbox.unseen.length };

  // close the mobile drawer on navigation
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Opening a section clears its badge: stamp "seen now" and refetch the
  // layout so the count drops straight away. The inbox uses the bell's own
  // seen marker.
  const router = useRouter();
  useEffect(() => {
    const item = GROUPS.flatMap((g) => g.items).find((i) => i.badge && isActive(i, pathname));
    if (!item?.badge) return;
    if (item.badge === "inbox") {
      if (inbox.unseen.length) inbox.markAllSeen();
      return;
    }
    if (!(counts[item.badge] > 0)) return;
    document.cookie = `${SEEN_COOKIE_PREFIX}${item.badge}=${Date.now()}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, counts, inbox.unseen.length]);

  return (
    <div className="admin-backdrop min-h-screen">
      {/* ---- Vertical sidebar (fixed; reliable, no breakpoint hiding) ---- */}
      <aside
        className={cn(
          "no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.07] bg-[#07090F]/95 backdrop-blur-xl transition-transform duration-300",
          // hidden off-canvas on mobile unless toggled; always on-screen ≥ lg
          open ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] py-4 pl-5 pr-3">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="rounded-xl bg-gradient-to-br from-accent/30 to-accent-cyan/20 p-1 ring-1 ring-white/10">
              <LogoMark size={26} />
            </span>
            <span className="leading-tight">
              <span className="block font-bold">
                nuul<span className="text-accent-cyan">.</span>digital
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">admin</span>
            </span>
          </Link>
          <InboxBell inbox={inbox} className="hidden lg:flex" />
        </div>

        <nav className="flex flex-1 flex-col gap-4 overflow-y-auto p-3">
          {groups.map((group, gi) => {
            const expanded = !group.collapsible || contentOpen;
            return (
              <div key={group.title ?? gi} className="flex flex-col gap-0.5">
                {group.title &&
                  (group.collapsible ? (
                    <button
                      type="button"
                      onClick={() => setContentOpen((o) => !o)}
                      aria-expanded={expanded}
                      className="flex items-center justify-between px-3 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground/60 hover:text-foreground"
                    >
                      {group.title}
                      <ChevronDown className={cn("size-3.5 transition-transform", expanded && "rotate-180")} />
                    </button>
                  ) : (
                    <div className="px-3 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground/60">
                      {group.title}
                    </div>
                  ))}
                {expanded &&
                  group.items.map((item) => {
                    const active = isActive(item, pathname);
                    const count = item.badge ? allCounts[item.badge as keyof typeof allCounts] ?? 0 : 0;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all",
                          active
                            ? "bg-gradient-to-r from-accent/20 to-accent/[0.03] text-white ring-1 ring-inset ring-accent/25 before:absolute before:-left-3 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-accent-cyan"
                            : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                        )}
                      >
                        <item.icon className={cn("size-4 shrink-0", active && "text-accent-cyan")} />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {count > 0 && (
                          <span className="rounded-full bg-gradient-to-r from-accent to-accent-cyan px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white shadow-[0_0_12px_rgba(34,211,238,0.35)]">
                            {count > 99 ? "99+" : count}
                          </span>
                        )}
                      </Link>
                    );
                  })}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/[0.07] p-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
          >
            <ExternalLink className="size-4" /> Сайтаа үзэх
          </a>
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-2.5 ring-1 ring-white/[0.06]">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-cyan text-sm font-bold text-white">
              {(user.name || user.email || "?").trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1 text-xs">
              <div className="truncate font-medium text-foreground">{user.name || user.email}</div>
              <div className="truncate text-accent-cyan">{roleLabel}</div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              aria-label="Гарах"
              title="Гарах"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {open && (
        <div
          className="no-print fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      {/* ---- Content (offset by sidebar width on desktop) ---- */}
      <div className="min-w-0 overflow-x-clip lg:pl-64">
        {/* Mobile top bar with hamburger */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.07] bg-[#07090F]/90 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            onClick={() => setOpen(true)}
            aria-label="Цэс нээх"
            className="flex size-9 items-center justify-center rounded-lg border border-white/10"
          >
            <Menu className="size-5" />
          </button>
          <Link href="/admin" className="flex items-center gap-2">
            <LogoMark size={26} />
            <span className="font-bold">admin</span>
          </Link>
          <div className="flex items-center gap-1">
            <InboxBell inbox={inbox} />
            <button onClick={() => signOut({ callbackUrl: "/" })} aria-label="Гарах" className="flex size-9 items-center justify-center text-sm text-muted-foreground">
              <LogOut className="size-5" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
