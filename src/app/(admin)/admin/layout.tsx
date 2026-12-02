import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/admin";
import { SEEN_COOKIE_PREFIX } from "@/lib/admin-seen";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";

// Admin is always rendered at request time (reads the live DB + session).
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin — Nuul Digital",
  robots: { index: false, follow: false },
  // Installable as "Nuul Admin" (phone home screen / desktop app) for push alerts.
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "Nuul Admin", statusBarStyle: "black-translucent" as const },
  icons: { apple: "/admin-icon-192.png" },
};

/** One failing count must never take the whole admin down. */
async function count(fn: () => Promise<number>): Promise<number> {
  try {
    return await fn();
  } catch {
    return 0;
  }
}

/**
 * Sidebar badges: items that arrived since the admin last opened that section.
 *
 * They used to count every item still in its first status, so a request the
 * admin had read but not yet moved on stayed as a badge for days. Opening a
 * section now stamps a cookie (see AdminShell), and only newer items count.
 * The section's own list still shows every item's status.
 */
async function waitingCounts(): Promise<Record<string, number>> {
  if (!process.env.DATABASE_URL) return {};
  const jar = await cookies();
  const since = (key: string) => {
    const v = Number(jar.get(`${SEEN_COOKIE_PREFIX}${key}`)?.value);
    return Number.isFinite(v) && v > 0 ? new Date(v) : new Date(0);
  };
  const [briefs, softwareQuotes, leads, contacts, meetings, support, serviceOrders, domainOrders] = await Promise.all([
    count(() => db.projectBrief.count({ where: { status: "NEW", createdAt: { gt: since("briefs") } } })),
    // New requests, plus ones where MONT has priced since the admin last looked.
    count(() =>
      db.softwareQuote.count({
        where: {
          OR: [
            { status: "NEW", createdAt: { gt: since("softwareQuotes") } },
            { distributorRepliedAt: { gt: since("softwareQuotes") }, totalMnt: null, status: { not: "LOST" } },
          ],
        },
      })
    ),
    count(() => db.lead.count({ where: { status: "NEW", createdAt: { gt: since("leads") } } })),
    count(() => db.contactMessage.count({ where: { read: false, createdAt: { gt: since("contacts") } } })),
    count(() => db.meeting.count({ where: { status: "REQUESTED", createdAt: { gt: since("meetings") } } })),
    count(() => db.supportTicket.count({ where: { status: "NEW", createdAt: { gt: since("support") } } })),
    count(() => db.serviceOrder.count({ where: { status: { in: ["PAID", "FULFILLING"] }, updatedAt: { gt: since("serviceOrders") } } })),
    count(() => db.domainOrder.count({ where: { status: { in: ["PAID", "FULFILLING"] }, updatedAt: { gt: since("domainOrders") } } })),
  ]);
  return { briefs, softwareQuotes, leads, contacts, meetings, support, serviceOrders, domainOrders };
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  // Unauthenticated visitors only reach /admin/login (enforced by middleware);
  // render it without the dashboard chrome.
  if (!user) return <>{children}</>;

  const counts = await waitingCounts();
  return (
    <AdminShell user={user} counts={counts}>
      {children}
    </AdminShell>
  );
}
