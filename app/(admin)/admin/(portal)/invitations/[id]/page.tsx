import Link from "next/link";
import { asc, count, eq } from "drizzle-orm";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  MailCheck,
  Users,
  XCircle,
} from "lucide-react";
import { notFound } from "next/navigation";
import { InvitationForm } from "@/components/admin/invitation-form";
import {
  Badge,
  Card,
  Notice,
  PageTitle,
  buttonClass,
} from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { getSetting } from "@/lib/settings";
import { sanitizeInvitationBody } from "@/lib/rich-text";

export const metadata = { title: "Invitation details" };

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Indiana/Indianapolis",
});

function audienceLabel(audience: string) {
  return audience === "all_members"
    ? "All registered members"
    : "Subscribed members";
}

function statusTone(status: string): "neutral" | "success" | "warning" {
  if (status === "sent") return "success";
  if (status === "failed" || status === "partial" || status === "scheduled")
    return "warning";
  return "neutral";
}

export default async function InvitationDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; accepted?: string; failed?: string }>;
}) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const db = await getDb();
  const invitation = await db.query.invitations.findFirst({
    where: eq(schema.invitations.id, id),
  });
  if (!invitation) notFound();

  const recipients = await db
    .select()
    .from(schema.invitationRecipients)
    .where(eq(schema.invitationRecipients.invitationId, id))
    .orderBy(asc(schema.invitationRecipients.email));

  if (invitation.status === "draft") {
    const [allCount] = await db.select({ value: count() }).from(schema.members);
    const [subscribedCount] = await db
      .select({ value: count() })
      .from(schema.members)
      .where(eq(schema.members.receiveUpdates, true));

    return (
      <>
        <PageTitle
          title="Continue draft"
          description="Finish editing your message, save it, send it, or schedule it."
          actions={
            <Link
              href="/admin/invitations"
              className={buttonClass("secondary")}
            >
              <ArrowLeft className="h-4 w-4" /> Back to messages
            </Link>
          }
        />
        {query.saved && (
          <div className="mb-4">
            <Notice>Draft saved.</Notice>
          </div>
        )}
        <InvitationForm
          footer={await getSetting("contact")}
          initial={{
            id: invitation.id,
            subject: invitation.subject,
            body: sanitizeInvitationBody(invitation.body),
            audience: invitation.audience,
          }}
          audienceCounts={{
            all: allCount.value,
            subscribed: subscribedCount.value,
          }}
        />
      </>
    );
  }

  const sentCount = recipients.filter(
    (recipient) => recipient.status === "sent",
  ).length;
  const scheduledCount = recipients.filter(
    (recipient) => recipient.status === "scheduled",
  ).length;
  const failedCount = recipients.filter(
    (recipient) => recipient.status === "failed",
  ).length;

  return (
    <>
      <PageTitle
        title={invitation.subject}
        description={`${audienceLabel(invitation.audience)} · Created ${dateFormat.format(invitation.createdAt)}`}
        actions={
          <Link href="/admin/invitations" className={buttonClass("secondary")}>
            Back to messages
          </Link>
        }
      />
      {query.accepted !== undefined && (
        <div className="mb-4">
          <Notice tone={Number(query.failed) > 0 ? "error" : "success"}>
            {invitation.status === "scheduled"
              ? `Scheduled for ${dateFormat.format(invitation.scheduledAt ?? new Date())}. ${query.accepted} email${query.accepted === "1" ? "" : "s"} queued for delivery${Number(query.failed) > 0 ? `, ${query.failed} could not be queued` : ""}.`
              : `${query.accepted} email${query.accepted === "1" ? "" : "s"} queued for delivery${Number(query.failed) > 0 ? `, ${query.failed} could not be queued` : ""}.`}
          </Notice>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <Badge tone={statusTone(invitation.status)}>
              {invitation.status}
            </Badge>
            <Badge>{audienceLabel(invitation.audience)}</Badge>
          </div>
          <div
            className="text-sm leading-7 [&_h2]:my-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:my-2 [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_a]:text-primary [&_a]:underline [&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full"
            dangerouslySetInnerHTML={{
              __html: sanitizeInvitationBody(invitation.body),
            }}
          />
        </Card>
        <Card className="h-fit space-y-4 border-primary/20 bg-primary/[0.03]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MailCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-semibold">Delivery details</h2>
              <p className="text-xs text-muted-foreground">Message delivery overview</p>
            </div>
          </div>
          <div className="rounded-xl border border-primary/15 bg-background p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Recipients</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight text-primary">{invitation.recipientCount}</p>
              </div>
              <span className="rounded-lg bg-primary/10 p-2 text-primary">
                <Users className="h-5 w-5" />
              </span>
            </div>
          </div>
          {(invitation.sentAt || invitation.scheduledAt) && (
            <div className="flex items-start gap-3 rounded-xl bg-primary/5 p-3">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0 text-sm">
                {invitation.sentAt && (
                  <>
                    <p className="text-xs text-muted-foreground">
                      {invitation.scheduledAt ? "Schedule requested" : "Queued for delivery"}
                    </p>
                    <p className="font-medium">{dateFormat.format(invitation.sentAt)}</p>
                  </>
                )}
                {invitation.scheduledAt && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Scheduled for {dateFormat.format(invitation.scheduledAt)} Indianapolis time
                  </p>
                )}
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-700 dark:text-emerald-300">
              <div className="flex items-center gap-1.5 text-xs font-medium">
                <CheckCircle2 className="h-4 w-4" />
                Successful
              </div>
              <p className="mt-2 text-2xl font-semibold">
                {invitation.scheduledAt ? scheduledCount : sentCount}
              </p>
            </div>
            <div className={`rounded-xl p-3 ${failedCount > 0 ? "bg-destructive/10 text-destructive" : "bg-secondary text-muted-foreground"}`}>
              <div className="flex items-center gap-1.5 text-xs font-medium">
                <XCircle className="h-4 w-4" />
                Failed
              </div>
              <p className="mt-2 text-2xl font-semibold">{failedCount}</p>
            </div>
          </div>
          {invitation.status === "scheduled" && (
            <p className="rounded-lg border-l-2 border-primary/50 bg-primary/5 px-3 py-2 text-xs text-muted-foreground">
              Final delivery outcomes may not appear here.
            </p>
          )}
        </Card>
      </div>
      <Card className="mt-6">
        <h2 className="mb-3 font-semibold">Recipients ({recipients.length})</h2>
        {recipients.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No recipient records are available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Name</th>
                  <th className="py-2 pr-4 font-medium">Email</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recipients.map((recipient) => (
                  <tr key={recipient.id}>
                    <td className="py-3 pr-4">
                      {recipient.firstName} {recipient.lastName}
                    </td>
                    <td className="py-3 pr-4">{recipient.email}</td>
                    <td className="py-3 pr-4">
                      <Badge
                        tone={
                          recipient.status === "failed"
                            ? "warning"
                            : recipient.status === "sent" ||
                                recipient.status === "scheduled"
                              ? "success"
                              : "neutral"
                        }
                      >
                        {recipient.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-xs text-muted-foreground">
                      {recipient.error ??
                        (recipient.resendEmailId
                          ? `Delivery reference: ${recipient.resendEmailId}`
                          : "Not available")}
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
