import Link from "next/link";
import { desc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { Badge, Card, PageTitle, buttonClass } from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Invitations" };

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Indiana/Indianapolis",
});

function statusTone(status: string): "neutral" | "success" | "warning" {
  if (status === "sent") return "success";
  if (status === "failed" || status === "partial" || status === "scheduled") return "warning";
  return "neutral";
}

function audienceLabel(audience: string) {
  return audience === "all_members" ? "All members" : "Subscribed members";
}

export default async function InvitationsPage() {
  await requireAdmin();
  const db = await getDb();
  const invitations = await db
    .select()
    .from(schema.invitations)
    .orderBy(desc(schema.invitations.createdAt));

  return (
    <>
      <PageTitle
        title="Invitations"
        description="Send service announcements and reminders to registered PCCG members."
        actions={<Link href="/admin/invitations/new" className={buttonClass()}><Plus className="h-4 w-4" /> New message</Link>}
      />
      <Card>
        {invitations.length === 0 ? (
          <div className="py-8 text-center">
            <p className="font-medium">No messages yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Create a message to announce an upcoming service or event.</p>
            <Link href="/admin/invitations/new" className={buttonClass("primary", "mt-4")}>Compose a message</Link>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {invitations.map((invitation) => (
              <li key={invitation.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/invitations/${invitation.id}`} className="font-medium hover:underline">
                    {invitation.subject}
                  </Link>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {audienceLabel(invitation.audience)} · {invitation.recipientCount} recipient{invitation.recipientCount === 1 ? "" : "s"} · Created {dateFormat.format(invitation.createdAt)}
                  </p>
                  {invitation.scheduledAt && (
                    <p className="mt-1 text-xs text-muted-foreground">Scheduled for {dateFormat.format(invitation.scheduledAt)} Indianapolis time</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={statusTone(invitation.status)}>{invitation.status}</Badge>
                  <Link href={`/admin/invitations/${invitation.id}`} className={buttonClass("secondary", "h-8 px-3 text-xs")}>
                    {invitation.status === "draft" ? "Continue draft" : "View details"}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
