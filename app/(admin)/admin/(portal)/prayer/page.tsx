import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { Badge, Card, PageTitle, buttonClass } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deletePrayerRequest, setPrayerStatus } from "./actions";

export const metadata = { title: "Prayer requests" };

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Africa/Lagos",
});

export default async function PrayerRequestsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireAdmin();
  const { show } = await searchParams;
  const showAll = show === "all";
  const db = await getDb();
  const p = schema.prayerRequests;
  const [rows, [{ open }]] = await Promise.all([
    db.select().from(p).where(showAll ? undefined : eq(p.status, "new")).orderBy(desc(p.createdAt)).limit(300),
    db.select({ open: count() }).from(p).where(eq(p.status, "new")),
  ]);

  return (
    <>
      <PageTitle
        title="Prayer requests"
        description={`${open} waiting for prayer. Requests are private: they are never shown on the website.`}
      />
      <div className="mb-4 flex gap-2">
        <Link href="/admin/prayer" className={buttonClass(showAll ? "secondary" : "primary", "h-9 px-4 text-xs")}>Waiting ({open})</Link>
        <Link href="/admin/prayer?show=all" className={buttonClass(showAll ? "primary" : "secondary", "h-9 px-4 text-xs")}>All requests</Link>
      </div>

      {rows.length === 0 ? (
        <Card>
          <p className="text-sm text-muted-foreground">
            {showAll ? "No prayer requests yet." : "No requests waiting. Requests sent from the Prayer page appear here."}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => (
            <Card key={r.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{r.name || "Anonymous"}</p>
                  <p className="text-xs text-muted-foreground">{dateFormat.format(r.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {r.wantsContact && <Badge tone="warning">Wants a call back</Badge>}
                  {r.status === "prayed" ? <Badge tone="success">Prayed for</Badge> : <Badge>Waiting</Badge>}
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line leading-relaxed">{r.request}</p>
              {(r.email || r.phone) && (
                <p className="mt-4 text-sm text-muted-foreground">
                  {r.phone && <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="mr-4 hover:underline">{r.phone}</a>}
                  {r.email && <a href={`mailto:${r.email}`} className="break-all hover:underline">{r.email}</a>}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                <form action={setPrayerStatus}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value={r.status === "prayed" ? "new" : "prayed"} />
                  <button className={buttonClass(r.status === "prayed" ? "secondary" : "primary", "h-8 px-3 text-xs")}>
                    {r.status === "prayed" ? "Move back to waiting" : "Mark as prayed for"}
                  </button>
                </form>
                <form action={deletePrayerRequest}>
                  <input type="hidden" name="id" value={r.id} />
                  <ConfirmButton message="Delete this prayer request? This cannot be undone." variant="ghost" className="h-8 px-3 text-xs text-destructive">
                    Delete
                  </ConfirmButton>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
