import { getSessionUser } from "@/lib/admin";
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

/** Items waiting for someone — shown as badges in the sidebar. */
async function waitingCounts(): Promise<Record<string, number>> {
  if (!process.env.DATABASE_URL) return {};
  const [briefs, softwareQuotes, leads, contacts, meetings, support, serviceOrders, domainOrders] = await Promise.all([
    count(() => db.projectBrief.count({ where: { status: "NEW" } })),
    // New requests, plus ones where MONT has priced but nobody sent the quote yet.
    count(() =>
      db.softwareQuote.count({
        where: { OR: [{ status: "NEW" }, { distributorRepliedAt: { not: null }, totalMnt: null, status: { not: "LOST" } }] },
      })
    ),
    count(() => db.lead.count({ where: { status: "NEW" } })),
    count(() => db.contactMessage.count({ where: { read: false } })),
    count(() => db.meeting.count({ where: { status: "REQUESTED" } })),
    count(() => db.supportTicket.count({ where: { status: "NEW" } })),
    count(() => db.serviceOrder.count({ where: { status: { in: ["PAID", "FULFILLING"] } } })),
    count(() => db.domainOrder.count({ where: { status: { in: ["PAID", "FULFILLING"] } } })),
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
