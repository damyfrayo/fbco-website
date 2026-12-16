"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { churchLocalToDate } from "@/lib/time";

export type EventFormState = { error?: string; fieldErrors?: Record<string, string> };

const imagePath = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || v.startsWith("/") || /^https:\/\//.test(v), "Use a path like /images/... or an https:// link");

const eventInput = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Give the event a title").max(160),
  category: z.string().trim().max(40),
  startsAt: z.string().min(1, "Pick a start date and time"),
  endsAt: z.string(),
  location: z.string().trim().max(200),
  imageUrl: imagePath,
  description: z.string().trim().max(5000),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
});

function slugify(title: string) {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "event";
}

export async function saveEvent(_prev: EventFormState, formData: FormData): Promise<EventFormState> {
  await requireAdmin();
  const parsed = eventInput.safeParse({
    id: (formData.get("id") as string) || undefined,
    title: formData.get("title") ?? "",
    category: formData.get("category") ?? "",
    startsAt: formData.get("startsAt") ?? "",
    endsAt: formData.get("endsAt") ?? "",
    location: formData.get("location") ?? "",
    imageUrl: formData.get("imageUrl") ?? "",
    description: formData.get("description") ?? "",
    isPublished: formData.get("isPublished") === "on",
    isFeatured: formData.get("isFeatured") === "on",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  const d = parsed.data;
  const startsAt = churchLocalToDate(d.startsAt);
  const endsAt = d.endsAt ? churchLocalToDate(d.endsAt) : null;
  if (!startsAt) return { fieldErrors: { startsAt: "Invalid date" }, error: "Please fix the highlighted fields." };
  if (endsAt && endsAt < startsAt) return { fieldErrors: { endsAt: "Ends before it starts" }, error: "Please fix the highlighted fields." };

  const values = {
    title: d.title,
    category: d.category || null,
    startsAt,
    endsAt,
    location: d.location || null,
    imageUrl: d.imageUrl || null,
    description: d.description || null,
    isPublished: d.isPublished,
    isFeatured: d.isFeatured,
  };

  const db = await getDb();
  if (d.id) {
    await db.update(schema.events).set(values).where(eq(schema.events.id, d.id));
  } else {
    let slug = slugify(d.title);
    const clash = await db.query.events.findFirst({ where: eq(schema.events.slug, slug) });
    if (clash) slug = `${slug}-${randomBytes(2).toString("hex")}`;
    await db.insert(schema.events).values({ ...values, slug });
  }

  revalidatePath("/admin/events");
  redirect("/admin/events?saved=1");
}

export async function deleteEvent(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const db = await getDb();
  await db.delete(schema.events).where(eq(schema.events.id, id));
  revalidatePath("/admin/events");
  redirect("/admin/events");
}

export async function togglePublished(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const publish = formData.get("publish") === "1";
  const db = await getDb();
  await db.update(schema.events).set({ isPublished: publish }).where(eq(schema.events.id, id));
  revalidatePath("/admin/events");
}
