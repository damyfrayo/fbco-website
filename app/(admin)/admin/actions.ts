"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { clientIp, rateLimit, resetRateLimit } from "@/lib/spam";
import { findValidInvite } from "@/lib/invites";
import { createSession, destroySession, hashPassword, isAuthConfigured, verifyPassword } from "@/lib/auth";

const NOT_CONFIGURED = "Admin sign-in isn't set up on this server yet: AUTH_SECRET is missing. Add it to the environment and restart.";

export type AuthState = { error?: string };

const credentials = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isAuthConfigured()) return { error: NOT_CONFIGURED };
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter your email and password." };

  // Brute-force protection: 10 attempts per IP and 5 per account every 15 minutes.
  const ip = await clientIp();
  const [ipOk, emailOk] = await Promise.all([
    rateLimit(`login-ip:${ip}`, 10, 15 * 60),
    rateLimit(`login-email:${parsed.data.email}`, 5, 15 * 60),
  ]);
  if (!ipOk || !emailOk) return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };

  const db = await getDb();
  const admin = await db.query.adminUsers.findFirst({ where: eq(schema.adminUsers.email, parsed.data.email) });
  const ok = admin ? await verifyPassword(parsed.data.password, admin.passwordHash) : false;
  if (!admin || !ok) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return { error: "That email and password don't match an admin account." };
  }

  await db.update(schema.adminUsers).set({ lastLoginAt: new Date() }).where(eq(schema.adminUsers.id, admin.id));
  await resetRateLimit(`login-email:${parsed.data.email}`);
  await createSession(admin.id);
  redirect("/admin");
}

const acceptSchema = z
  .object({
    token: z.string().min(20),
    name: z.string().trim().min(2, "Enter your name").max(80),
    password: z.string().min(10, "Use at least 10 characters"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "Passwords don't match", path: ["confirm"] });

/**
 * Accept an admin invite: the ONLY way to create an admin account.
 * (There is deliberately no public sign-up or first-run setup form.)
 */
export async function acceptInvite(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isAuthConfigured()) return { error: NOT_CONFIGURED };
  const parsed = acceptSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };

  const ip = await clientIp();
  if (!(await rateLimit(`invite-ip:${ip}`, 10, 15 * 60))) return { error: "Too many attempts. Please wait 15 minutes and try again." };

  const invite = await findValidInvite(parsed.data.token);
  if (!invite) return { error: "This invitation link is invalid, has expired or was already used. Ask an admin to send a new one." };

  const db = await getDb();
  const existing = await db.query.adminUsers.findFirst({ where: eq(schema.adminUsers.email, invite.email) });
  if (existing) {
    await db.update(schema.adminInvites).set({ revokedAt: new Date() }).where(eq(schema.adminInvites.id, invite.id));
    return { error: "An admin account with this email already exists. Please sign in instead." };
  }

  const [admin] = await db
    .insert(schema.adminUsers)
    .values({ name: parsed.data.name, email: invite.email, passwordHash: await hashPassword(parsed.data.password), role: invite.role, lastLoginAt: new Date() })
    .returning({ id: schema.adminUsers.id });
  await db.update(schema.adminInvites).set({ acceptedAt: new Date() }).where(eq(schema.adminInvites.id, invite.id));

  await createSession(admin.id);
  redirect("/admin");
}

export async function signOut() {
  await destroySession();
  redirect("/admin/login");
}
