import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { adminInviteEmail, sendEmail } from "@/lib/email";
import { getSetting } from "@/lib/settings";
import { SITE_URL } from "@/lib/seo";

export const INVITE_DAYS = 7;
export type AdminRole = "admin" | "editor";

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export function siteOrigin() {
  return SITE_URL;
}

export function inviteLink(token: string, origin = siteOrigin()) {
  return `${origin}/admin/invite/${token}`;
}

/**
 * Create an invite and try to email it. Any earlier pending invite for the same
 * email is revoked so only the newest link works.
 */
export async function createAdminInvite(opts: {
  email: string;
  name?: string | null;
  role: AdminRole;
  invitedBy?: { id: string; name: string } | null;
  origin?: string;
}) {
  const db = await getDb();
  const email = opts.email.trim().toLowerCase();
  const now = new Date();
  await db
    .update(schema.adminInvites)
    .set({ revokedAt: now })
    .where(and(eq(schema.adminInvites.email, email), isNull(schema.adminInvites.acceptedAt), isNull(schema.adminInvites.revokedAt)));

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now.getTime() + INVITE_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(schema.adminInvites).values({
    email,
    name: opts.name?.trim() || null,
    role: opts.role,
    tokenHash: hash(token),
    invitedBy: opts.invitedBy?.id ?? null,
    expiresAt,
  });

  const link = inviteLink(token, opts.origin);
  const expires = expiresAt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const footer = await getSetting("contact");
  const mail = adminInviteEmail({ name: opts.name, inviter: opts.invitedBy?.name, role: opts.role, link, expires, footer });
  const emailed = await sendEmail({ to: email, ...mail });
  return { link, emailed, expiresAt };
}

/** A usable (not accepted, not revoked, not expired) invite for this token, or null. */
export async function findValidInvite(token: string) {
  if (!token || token.length < 20) return null;
  const db = await getDb();
  const invite = await db.query.adminInvites.findFirst({
    where: and(
      eq(schema.adminInvites.tokenHash, hash(token)),
      isNull(schema.adminInvites.acceptedAt),
      isNull(schema.adminInvites.revokedAt),
      gt(schema.adminInvites.expiresAt, new Date()),
    ),
  });
  return invite ?? null;
}
