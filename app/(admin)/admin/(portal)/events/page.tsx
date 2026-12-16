import Link from "next/link";
import { desc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatEventDate, now as currentTime } from "@/lib/time";
import type { ChurchEvent } from "@/db/schema";
import { Badge, Card, Notice, PageTitle, buttonClass } from "@/components/admin/ui";
import { togglePublished } from "./actions";

export const metadata = { title: "Events" };

function EventList({ items, empty }: { items: ChurchEvent[]; empty: string }) {
  return (
    items.length === 0 ? (
      <p className="text-sm text-muted-foreground">{empty}</p>
    ) : (
      <ul className="divide-y divide-border">
        {items.map((e) => {
          const d = formatEventDate(e.startsAt.toISOString());
          return (
            <li key={e.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
              <span className="flex w-14 shrink-0 flex-col items-center rounded-lg bg-secondary py-1.5">
                <span className="text-lg font-semibold leading-none">{d.day}</span>
                <span className="text-[10px] uppercase text-muted-foreground">{d.month}</span>
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/events/${e.id}`} className="font-medium hover:underline">{e.title}</Link>
                <p className="text-sm text-muted-foreground">
                  {d.time}
                  {e.location ? ` · ${e.location}` : ""}
                  {e.category ? ` · ${e.category}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {e.isFeatured && <Badge>Featured</Badge>}
                {e.isPublished ? <Badge tone="success">Published</Badge> : <Badge tone="warning">Draft</Badge>}
                <form action={togglePublished}>
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="publish" value={e.isPublished ? "0" : "1"} />
                  <button className={buttonClass("secondary", "h-8 px-3 text-xs")}>{e.isPublished ? "Unpublish" : "Publish"}</button>
                </form>
                <Link href={`/admin/events/${e.id}`} className={buttonClass("ghost", "h-8 px-3 text-xs")}>Edit</Link>
              </div>
            </li>
          );
        })}
      </ul>
    )
  );
}

export default async function EventsAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const db = await getDb();
  const rows = await db.select().from(schema.events).orderBy(desc(schema.events.startsAt));
  const now = currentTime().getTime();
  const upcoming = rows.filter((r) => r.startsAt.getTime() >= now).reverse();
  const past = rows.filter((r) => r.startsAt.getTime() < now);


  return (
    <>
      <PageTitle
        title="Events"
        description="Published upcoming events appear on the home page and the Events page."
        actions={
          <Link href="/admin/events/new" className={buttonClass()}>
            <Plus className="h-4 w-4" /> New event
          </Link>
        }
      />
      {saved && <div className="mb-4"><Notice>Event saved.</Notice></div>}
      <Card>
        <h2 className="mb-2 font-semibold">Upcoming</h2>
        <EventList items={upcoming} empty="No upcoming events. Create one to show it on the website." />
      </Card>
      {past.length > 0 && (
        <Card className="mt-6">
          <h2 className="mb-2 font-semibold">Past</h2>
          <EventList items={past} empty="" />
        </Card>
      )}
    </>
  );
}
