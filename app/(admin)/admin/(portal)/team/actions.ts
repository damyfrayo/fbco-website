"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { and, eq, isNull, ne } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireFullAdmin } from "@/lib/auth";
import { createAdminInvite } from "@/lib/invites";
import { normalizeSiteUrl } from "@/lib/seo";

export type InviteState = { error?: string; link?: string; emailed?: boolean; email?: string };

const inviteSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  name: z.string().trim().max(80).optional(),
  role: z.enum(["admin", "editor"]),
});

/** Prefer the configured site URL; fall back to the address the admin is using right now. */
async function origin() {
  if (process.env.NEXT_PUBLIC_SITE_URL?.trim()) return normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function inviteAdmin(_p: InviteState, fd: FormData): Promise<InviteState> {
  const me = await requireFullAdmin();
  const parsed = inviteSchema.safeParse({ email: fd.get("email"), name: fd.get("name") || undefined, role: fd.get("role") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };

  const db = await getDb();
  const exists = await db.query.adminUsers.findFirst({ where: eq(schema.adminUsers.email, parsed.data.email) });
  if (exists) return { error: `${parsed.data.email} already has an admin account.` };

  const { link, emailed } = await createAdminInvite({ ...parsed.data, invitedBy: { id: me.id, name: me.name }, origin: await origin() });
  revalidatePath("/admin/team");
  return { link, emailed, email: parsed.data.email };
}

/** Send a fresh link for a pending invite (the old link stops working). */
export async function resendInvite(_p: InviteState, fd: FormData): Promise<InviteState> {
  const me = await requireFullAdmin();
  const id = String(fd.get("id") ?? "");
  const db = await getDb();
  const invite = await db.query.adminInvites.findFirst({ where: eq(schema.adminInvites.id, id) });
  if (!invite || invite.acceptedAt) return { error: "That invitation no longer exists." };
  const { link, emailed } = await createAdminInvite({
    email: invite.email,
    name: invite.name,
    role: invite.role,
    invitedBy: { id: me.id, name: me.name },
    origin: await origin(),
  });
  revalidatePath("/admin/team");
  return { link, emailed, email: invite.email };
}

export async function revokeInvite(fd: FormData) {
  await requireFullAdmin();
  const db = await getDb();
  await db
    .update(schema.adminInvites)
    .set({ revokedAt: new Date() })
    .where(and(eq(schema.adminInvites.id, String(fd.get("id") ?? "")), isNull(schema.adminInvites.acceptedAt)));
  revalidatePath("/admin/team");
}

async function otherAdminsCount(excludeId: string) {
  const db = await getDb();
  const rows = await db
    .select({ id: schema.adminUsers.id })
    .from(schema.adminUsers)
    .where(and(eq(schema.adminUsers.role, "admin"), ne(schema.adminUsers.id, excludeId)));
  return rows.length;
}

export async function setRole(fd: FormData) {
  const me = await requireFullAdmin();
  const id = String(fd.get("id") ?? "");
  const role = fd.get("role") === "admin" ? "admin" : "editor";
  if (!id || id === me.id) return; // you can't change your own role
  if (role === "editor" && (await otherAdminsCount(id)) === 0) return; // always keep one admin
  const db = await getDb();
  await db.update(schema.adminUsers).set({ role }).where(eq(schema.adminUsers.id, id));
  revalidatePath("/admin/team");
}

export async function removeAdmin(fd: FormData) {
  const me = await requireFullAdmin();
  const id = String(fd.get("id") ?? "");
  if (!id || id === me.id) return; // can't remove yourself
  if ((await otherAdminsCount(id)) === 0) return; // always keep one admin
  const db = await getDb();
  await db.delete(schema.adminUsers).where(eq(schema.adminUsers.id, id));
  revalidatePath("/admin/team");
}
