"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { hashPassword, requireAdmin, requireFullAdmin } from "@/lib/auth";
import { counselingSchema, contactSchema, givingSchema, saveSetting } from "@/lib/settings";

export type SaveState = { ok?: boolean; error?: string };
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");

function refreshSite() {
  revalidatePath("/", "layout");
}

export async function saveContact(_p: SaveState, fd: FormData): Promise<SaveState> {
  await requireAdmin();
  const parsed = contactSchema.safeParse({
    address: str(fd, "address"),
    phone: str(fd, "phone"),
    email: str(fd, "email"),
    mapUrl: str(fd, "mapUrl"),
    facebookUrl: str(fd, "facebookUrl"),
    instagramUrl: str(fd, "instagramUrl"),
    youtubeUrl: str(fd, "youtubeUrl"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  const badLink = (["facebookUrl", "instagramUrl", "youtubeUrl"] as const).find((k) => parsed.data[k] && !/^https:\/\//.test(parsed.data[k]));
  if (badLink) return { error: "Social links must start with https:// (or be left empty to hide them)." };
  await saveSetting("contact", parsed.data);
  refreshSite();
  return { ok: true };
}

export async function saveGiving(_p: SaveState, fd: FormData): Promise<SaveState> {
  await requireFullAdmin();
  const onlineUrl = str(fd, "onlineUrl").trim();
  if (onlineUrl && !/^https:\/\//.test(onlineUrl)) return { error: "The online giving link must start with https://" };
  const parsed = givingSchema.safeParse({ intro: str(fd, "intro"), onlineUrl, onlineLabel: str(fd, "onlineLabel") || "Give online", otherWays: str(fd, "otherWays") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  await saveSetting("giving", parsed.data);
  refreshSite();
  return { ok: true };
}

export async function saveCounseling(_p: SaveState, fd: FormData): Promise<SaveState> {
  await requireAdmin();
  let slots: unknown = [];
  try {
    slots = JSON.parse(str(fd, "slots") || "[]");
  } catch {
    return { error: "Could not read the session times." };
  }
  const parsed = counselingSchema.safeParse({
    enabled: fd.get("enabled") === "on",
    slots,
    location: str(fd, "location"),
    howToBook: str(fd, "howToBook"),
    note: str(fd, "note"),
    pastorName: str(fd, "pastorName") || "our Resident Pastor",
    pastorPhone: str(fd, "pastorPhone"),
    pastorEmail: str(fd, "pastorEmail"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  const bad = parsed.data.slots.find((s) => !s.start || !s.end || s.end <= s.start);
  if (bad) return { error: `Check the ${bad.day} session: the end time must be after the start time.` };
  if (parsed.data.enabled && parsed.data.slots.length === 0) return { error: "Add at least one session time, or switch counseling off." };
  await saveSetting("counseling", parsed.data);
  refreshSite();
  return { ok: true };
}

export async function changeOwnPassword(_p: SaveState, fd: FormData): Promise<SaveState> {
  const me = await requireAdmin();
  const pw = str(fd, "password");
  if (pw.length < 10) return { error: "Use at least 10 characters." };
  if (pw !== str(fd, "confirm")) return { error: "Passwords don't match." };
  const db = await getDb();
  await db.update(schema.adminUsers).set({ passwordHash: await hashPassword(pw) }).where(eq(schema.adminUsers.id, me.id));
  return { ok: true };
}
