"use server";

import { and, asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { sendEmailDetailed } from "@/lib/email";
import { churchEmailTextFooter, personalize, renderChurchEmail, type EmailFooterInfo } from "@/lib/email-layout";
import { getSetting } from "@/lib/settings";
import { invitationBodyToText, sanitizeInvitationBody } from "@/lib/rich-text";
import { SITE_URL } from "@/lib/seo";
import { churchLocalToDate } from "@/lib/time";

export type InvitationFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

const invitationInput = z.object({
  id: z.uuid().optional(),
  subject: z.string().trim().min(2, "Add a subject").max(200),
  body: z.string().trim().min(2, "Write a message").max(20000),
  audience: z.enum(["all_members", "subscribed_members"]),
  intent: z.enum(["draft", "send", "schedule"]),
  scheduledAt: z.string(),
});

function buildMessage(
  body: string,
  includeUnsubscribe: boolean,
  footer: EmailFooterInfo,
  firstName: string | null,
) {
  const unsubscribeUrl = includeUnsubscribe ? `${SITE_URL}/unsubscribe` : undefined;
  const bodyHtml = personalize(sanitizeInvitationBody(body, true), firstName);
  const bodyText = personalize(invitationBodyToText(body), firstName, false);
  return {
    html: renderChurchEmail({ bodyHtml, footer, unsubscribeUrl, preheader: bodyText.replace(/\s+/g, " ").slice(0, 120) }),
    text: `${bodyText}\n\n${churchEmailTextFooter(footer, unsubscribeUrl)}`,
  };
}

function stringValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function saveInvitation(
  _previous: InvitationFormState,
  formData: FormData,
): Promise<InvitationFormState> {
  const admin = await requireAdmin();
  const parsed = invitationInput.safeParse({
    id: stringValue(formData, "id") || undefined,
    subject: stringValue(formData, "subject"),
    body: stringValue(formData, "body"),
    audience: stringValue(formData, "audience"),
    intent: stringValue(formData, "intent"),
    scheduledAt: stringValue(formData, "scheduledAt"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  const input = parsed.data;
  const safeBody = sanitizeInvitationBody(input.body);
  if (!invitationBodyToText(safeBody)) {
    return { error: "Please add some message text.", fieldErrors: { body: "Message cannot be empty." } };
  }
  const db = await getDb();
  const existing = input.id
    ? await db.query.invitations.findFirst({ where: eq(schema.invitations.id, input.id) })
    : undefined;

  if (input.id && (!existing || existing.status !== "draft")) {
    return { error: "Only a saved draft can be edited." };
  }

  if (input.intent === "draft") {
    const values = {
      subject: input.subject,
      body: safeBody,
      audience: input.audience,
      status: "draft" as const,
      scheduledAt: null,
      recipientCount: 0,
    };
    const campaign = existing
      ? (await db.update(schema.invitations)
          .set(values)
          .where(and(eq(schema.invitations.id, existing.id), eq(schema.invitations.status, "draft")))
          .returning({ id: schema.invitations.id }))[0]
      : (await db.insert(schema.invitations)
          .values({ ...values, createdBy: admin.id })
          .returning({ id: schema.invitations.id }))[0];

    if (!campaign) return { error: "This draft is no longer available to edit." };
    revalidatePath("/admin/invitations");
    redirect(`/admin/invitations/${campaign.id}?saved=1`);
  }

  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    return { error: "Email delivery is not configured yet. Please contact the site administrator." };
  }

  let scheduledAt: Date | null = null;
  if (input.intent === "schedule") {
    scheduledAt = churchLocalToDate(input.scheduledAt);
    if (!scheduledAt || scheduledAt.getTime() < Date.now() + 60_000) {
      return { fieldErrors: { scheduledAt: "Choose an Indianapolis time at least one minute from now." } };
    }
    if (scheduledAt.getTime() > Date.now() + 30 * 24 * 60 * 60 * 1000) {
      return { fieldErrors: { scheduledAt: "Messages can be scheduled up to 30 days in advance." } };
    }
  }

  const recipients = await db
    .select({
      email: schema.members.email,
      firstName: schema.members.firstName,
      lastName: schema.members.lastName,
    })
    .from(schema.members)
    .where(input.audience === "subscribed_members" ? eq(schema.members.receiveUpdates, true) : undefined)
    .orderBy(asc(schema.members.email));

  if (recipients.length === 0) {
    return { error: "There are no members in this audience to send to." };
  }

  const campaignValues = {
    subject: input.subject,
    body: safeBody,
    audience: input.audience,
    status: "sending" as const,
    scheduledAt,
    recipientCount: recipients.length,
    sentAt: null,
  };
  const campaign = existing
    ? (await db.update(schema.invitations)
        .set(campaignValues)
        .where(and(eq(schema.invitations.id, existing.id), eq(schema.invitations.status, "draft")))
        .returning({ id: schema.invitations.id }))[0]
    : (await db.insert(schema.invitations)
        .values({ ...campaignValues, createdBy: admin.id })
        .returning({ id: schema.invitations.id }))[0];

  if (!campaign) return { error: "This draft is no longer available to send." };

  const recipientRows = await db
    .insert(schema.invitationRecipients)
    .values(recipients.map((recipient) => ({ ...recipient, invitationId: campaign.id })))
    .returning({ id: schema.invitationRecipients.id, email: schema.invitationRecipients.email });
  const recipientIds = new Map(recipientRows.map((recipient) => [recipient.email, recipient.id]));
  const footer = await getSetting("contact");
  const includeUnsubscribe = input.audience === "subscribed_members";
  let accepted = 0;
  let failed = 0;

  for (let start = 0; start < recipients.length; start += 5) {
    const batch = recipients.slice(start, start + 5);
    const outcomes = await Promise.all(batch.map(async (recipient) => {
      const result = await sendEmailDetailed({
        to: recipient.email,
        subject: personalize(input.subject, recipient.firstName, false),
        ...buildMessage(safeBody, includeUnsubscribe, footer, recipient.firstName),
        ...(scheduledAt ? { scheduledAt } : {}),
        idempotencyKey: `invitation-${campaign.id}-${recipientIds.get(recipient.email)}`,
      });
      await db
        .update(schema.invitationRecipients)
        .set("id" in result
          ? {
              status: scheduledAt ? "scheduled" : "sent",
              resendEmailId: result.id,
              sentAt: new Date(),
            }
          : { status: "failed", error: result.error.slice(0, 1000) })
        .where(eq(schema.invitationRecipients.id, recipientIds.get(recipient.email)!));
      return result;
    }));
    accepted += outcomes.filter((outcome) => "id" in outcome).length;
    failed += outcomes.length - outcomes.filter((outcome) => "id" in outcome).length;
  }

  const status = failed === 0 ? (scheduledAt ? "scheduled" : "sent") : accepted === 0 ? "failed" : "partial";
  await db
    .update(schema.invitations)
    .set({ status, sentAt: new Date() })
    .where(eq(schema.invitations.id, campaign.id));

  revalidatePath("/admin/invitations");
  redirect(`/admin/invitations/${campaign.id}?accepted=${accepted}&failed=${failed}`);
}
