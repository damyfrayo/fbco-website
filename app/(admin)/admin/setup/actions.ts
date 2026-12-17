"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isDbConfigured } from "@/db";
import { createAdminInvite } from "@/lib/invites";
import { adminCount, checkSetupToken, runMigrations, setupEnabled } from "@/lib/setup";
import { clientIp, rateLimit } from "@/lib/spam";

export type SetupState = { error?: string };

const setupSchema = z.object({
  code: z.string().trim().min(1, "Enter the setup code."),
  name: z.string().trim().min(2, "Enter your name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(200),
});

export async function runSetup(_prev: SetupState, formData: FormData): Promise<SetupState> {
  if (!setupEnabled()) return { error: "Setup is switched off. Add SETUP_TOKEN in Vercel first." };
  if (!isDbConfigured()) return { error: "No database is connected. Add the Neon integration in Vercel first." };
  const parsed = setupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  if (!checkSetupToken(parsed.data.code)) return { error: "That setup code is not correct." };

  try {
    await runMigrations();
  } catch (err) {
    console.error("setup: migrations failed", err);
    return { error: "Could not create the database tables. Check the database connection in Vercel and try again." };
  }

  const ip = await clientIp();
  if (!(await rateLimit(`setup-ip:${ip}`, 5, 15 * 60))) return { error: "Too many attempts. Please wait 15 minutes and try again." };
  if ((await adminCount()) > 0) return { error: "Setup is already complete. Sign in, or ask an admin to invite you." };

  const { link } = await createAdminInvite({ email: parsed.data.email, name: parsed.data.name, role: "admin" });
  redirect(new URL(link).pathname);
}
