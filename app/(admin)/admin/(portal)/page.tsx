import Link from "next/link";
import { and, count, desc, eq, gte } from "drizzle-orm";
import { CalendarDays, HandHeart, HeartHandshake, UserPlus, Users } from "lucide-react";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { getSetting } from "@/lib/settings";
import { daysAgo, formatEventDate, now } from "@/lib/time";
import { Badge, Card, PageTitle, buttonClass } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const db = await getDb();
  const monthAgo = daysAgo(30);

  const [[{ total }], [{ recent }], upcoming, latest, counseling, [{ prayers }]] = await Promise.all([
    db.select({ total: count() }).from(schema.members),
    db.select({ recent: count() }).from(schema.members).where(gte(schema.members.createdAt, monthAgo)),
    db
      .select()
      .from(schema.events)
      .where(and(eq(schema.events.isPublished, true), gte(schema.events.startsAt, now())))
      .orderBy(schema.events.startsAt)
      .limit(4),
    db.select().from(schema.members).orderBy(desc(schema.members.createdAt)).limit(5),
    getSetting("counseling"),
    db.select({ prayers: count() }).from(schema.prayerRequests).where(eq(schema.prayerRequests.status, "new")),
  ]);

  const stats = [
    { label: "Members", value: total, icon: Users, href: "/admin/members" },
    { label: "New in the last 30 days", value: recent, icon: UserPlus, href: "/admin/members" },
    { label: "Upcoming events", value: upcoming.length, icon: CalendarDays, href: "/admin/events" },
    { label: "Prayer requests waiting", value: prayers, icon: HandHeart, href: "/admin/prayer" },
  ];

  return (
    <>
      <PageTitle title={`Welcome, ${admin.name.split(" ")[0]}`} description="Here is what's happening at FBC Ojodu." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="h-full transition-colors hover:border-ring">
              <s.icon className="h-5 w-5 text-muted-foreground" />
              <p className="mt-4 text-3xl font-semibold">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </Card>
          </Link>
        ))}
        <Link href="/admin/counseling">
          <Card className="h-full transition-colors hover:border-ring">
            <HeartHandshake className="h-5 w-5 text-muted-foreground" />
            <div className="mt-4">{counseling.enabled ? <Badge tone="success">Open</Badge> : <Badge tone="warning">Not running</Badge>}</div>
            <p className="mt-2 text-sm text-muted-foreground">Counseling sessions</p>
          </Card>
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Newest members</h2>
            <Link href="/admin/members" className="text-sm text-muted-foreground hover:text-foreground">View all</Link>
          </div>
          {latest.length === 0 ? (
            <p className="text-sm text-muted-foreground">No registrations yet. They will appear here when people use the Join form.</p>
          ) : (
            <ul className="divide-y divide-border">
              {latest.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{m.firstName} {m.lastName}</span>
                    <span className="block truncate text-muted-foreground">{m.email}</span>
                  </span>
                  {m.isFirstTimeVisitor && <Badge>First time</Badge>}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Coming up</h2>
            <Link href="/admin/events/new" className={buttonClass("secondary", "h-8 px-3 text-xs")}>New event</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming published events.</p>
          ) : (
            <ul className="divide-y divide-border">
              {upcoming.map((e) => {
                const d = formatEventDate(e.startsAt.toISOString());
                return (
                  <li key={e.id} className="flex items-center gap-4 py-3 text-sm">
                    <span className="flex w-12 shrink-0 flex-col items-center rounded-lg bg-secondary py-1">
                      <span className="font-semibold">{d.day}</span>
                      <span className="text-[10px] uppercase text-muted-foreground">{d.month}</span>
                    </span>
                    <Link href={`/admin/events/${e.id}`} className="min-w-0 truncate font-medium hover:underline">{e.title}</Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
