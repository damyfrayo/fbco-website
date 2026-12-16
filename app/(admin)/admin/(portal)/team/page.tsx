import { and, asc, desc, eq, gt, isNull } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireFullAdmin } from "@/lib/auth";
import { isEmailConfigured } from "@/lib/email";
import { Badge, Card, PageTitle } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { InviteForm, ResendInviteButton } from "@/components/admin/team-forms";
import { removeAdmin, revokeInvite, setRole } from "./actions";

export const metadata = { title: "Team" };

const fmt = (d: Date | null) =>
  d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Indiana/Indianapolis" }) : "Never";

export default async function TeamPage() {
  const me = await requireFullAdmin();
  const db = await getDb();
  const [admins, pending] = await Promise.all([
    db.select().from(schema.adminUsers).orderBy(asc(schema.adminUsers.createdAt)),
    db
      .select({
        id: schema.adminInvites.id,
        email: schema.adminInvites.email,
        name: schema.adminInvites.name,
        role: schema.adminInvites.role,
        expiresAt: schema.adminInvites.expiresAt,
        invitedBy: schema.adminUsers.name,
      })
      .from(schema.adminInvites)
      .leftJoin(schema.adminUsers, eq(schema.adminInvites.invitedBy, schema.adminUsers.id))
      .where(and(isNull(schema.adminInvites.acceptedAt), isNull(schema.adminInvites.revokedAt), gt(schema.adminInvites.expiresAt, new Date())))
      .orderBy(desc(schema.adminInvites.createdAt)),
  ]);
  const adminCount = admins.filter((a) => a.role === "admin").length;

  return (
    <>
      <PageTitle title="Team" description="Invite people to help run the website, and manage who has access." />

      <Card className="space-y-5">
        <div>
          <h2 className="font-semibold">Invite someone</h2>
          <p className="text-sm text-muted-foreground">
            {isEmailConfigured()
              ? "They'll get an email with a one-time link to set their own password."
              : "You'll get a one-time link to send them. (Add RESEND_API_KEY and EMAIL_FROM to send invitations by email automatically.)"}
          </p>
        </div>
        <InviteForm />
      </Card>

      {pending.length > 0 && (
        <Card className="mt-6 space-y-3">
          <h2 className="font-semibold">Pending invitations</h2>
          <ul className="divide-y divide-border">
            {pending.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 font-medium">
                    {i.name || i.email} <Badge tone="warning">Pending</Badge> <Badge>{i.role === "admin" ? "Admin" : "Editor"}</Badge>
                  </span>
                  <span className="block truncate text-muted-foreground">
                    {i.name ? `${i.email} · ` : ""}Invited by {i.invitedBy ?? "an admin"} · expires {fmt(i.expiresAt)}
                  </span>
                </span>
                <span className="flex items-center gap-1">
                  <ResendInviteButton id={i.id} />
                  <form action={revokeInvite}>
                    <input type="hidden" name="id" value={i.id} />
                    <ConfirmButton message={`Cancel the invitation for ${i.email}? The link will stop working.`} variant="ghost" className="h-8 px-2 text-xs text-destructive">
                      Revoke
                    </ConfirmButton>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="mt-6 space-y-3">
        <h2 className="font-semibold">People with access</h2>
        <ul className="divide-y divide-border">
          {admins.map((a) => {
            const isMe = a.id === me.id;
            const lastAdmin = a.role === "admin" && adminCount <= 1;
            return (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 font-medium">
                    {a.name} <Badge tone={a.role === "admin" ? "success" : "neutral"}>{a.role === "admin" ? "Admin" : "Editor"}</Badge>
                    {isMe && <Badge>You</Badge>}
                  </span>
                  <span className="block truncate text-muted-foreground">
                    {a.email} · last sign-in {fmt(a.lastLoginAt)}
                  </span>
                </span>
                {!isMe && (
                  <span className="flex items-center gap-1">
                    {!lastAdmin && (
                      <form action={setRole}>
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="role" value={a.role === "admin" ? "editor" : "admin"} />
                        <ConfirmButton
                          message={a.role === "admin" ? `Change ${a.name} to an editor?` : `Make ${a.name} an admin? They'll be able to invite and remove people.`}
                          variant="ghost"
                          className="h-8 px-2 text-xs"
                        >
                          {a.role === "admin" ? "Make editor" : "Make admin"}
                        </ConfirmButton>
                      </form>
                    )}
                    {!lastAdmin && (
                      <form action={removeAdmin}>
                        <input type="hidden" name="id" value={a.id} />
                        <ConfirmButton message={`Remove ${a.name}'s access to the admin portal?`} variant="ghost" className="h-8 px-2 text-xs text-destructive">
                          Remove
                        </ConfirmButton>
                      </form>
                    )}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
