import { count, desc, ilike, or } from "drizzle-orm";
import { Download, Search } from "lucide-react";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { AddMemberDialog } from "@/components/admin/add-member-dialog";
import { Badge, Card, Notice, PageTitle, buttonClass, inputClass } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteMember } from "./actions";

export const metadata = { title: "Members" };

export default async function MembersPage({ searchParams }: { searchParams: Promise<{ q?: string; created?: string }> }) {
  await requireAdmin();
  const query = await searchParams;
  const q = (query.q ?? "").trim();
  const db = await getDb();
  const m = schema.members;
  const like = `%${q}%`;
  const where = q ? or(ilike(m.firstName, like), ilike(m.lastName, like), ilike(m.email, like), ilike(m.phone, like), ilike(m.city, like)) : undefined;

  const [rows, [{ total }]] = await Promise.all([
    db.select().from(m).where(where).orderBy(desc(m.createdAt)).limit(500),
    db.select({ total: count() }).from(m),
  ]);

  return (
    <>
      <PageTitle
        title="Members"
        description={`${total} members in the directory.`}
        actions={
          <>
            <AddMemberDialog />
            <a href="/admin/members/export" className={buttonClass("secondary")}>
              <Download className="h-4 w-4" /> Export CSV
            </a>
          </>
        }
      />

      {query.created && <div className="mb-4"><Notice>Member added successfully.</Notice></div>}

      <form className="mb-4 flex gap-2" role="search">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input name="q" defaultValue={q} placeholder="Search name, email, phone or city" className={`${inputClass} pl-9`} />
        </div>
        <button className={buttonClass("secondary")}>Search</button>
      </form>

      <Card className="p-0 md:p-0">
        {rows.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">{q ? `No members match "${q}".` : "No members yet."}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">City</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => (
                  <tr key={r.id} className="align-top">
                    <td className="px-4 py-3 font-medium">{r.firstName} {r.lastName}</td>
                    <td className="px-4 py-3">
                      <a href={`mailto:${r.email}`} className="block hover:underline">{r.email}</a>
                      {r.phone && <span className="text-muted-foreground">{r.phone}</span>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{r.city ?? ""}</td>
                    <td className="space-x-1 px-4 py-3">
                      {r.isFirstTimeVisitor && <Badge>First time</Badge>}
                      {r.receiveUpdates ? <Badge tone="success">Gets updates</Badge> : <Badge tone="warning">No emails</Badge>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{r.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                    <td className="px-4 py-3 text-right">
                      <form action={deleteMember}>
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton message={`Delete ${r.firstName} ${r.lastName}? This cannot be undone.`} variant="ghost" className="h-8 px-2 text-xs text-destructive">
                          Delete
                        </ConfirmButton>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
