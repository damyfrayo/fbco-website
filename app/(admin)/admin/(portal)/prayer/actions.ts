"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";

export async function setPrayerStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = formData.get("status") === "prayed" ? "prayed" : "new";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const db = await getDb();
  await db.update(schema.prayerRequests).set({ status }).where(eq(schema.prayerRequests.id, id));
  revalidatePath("/admin/prayer");
  revalidatePath("/admin");
}

export async function deletePrayerRequest(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const db = await getDb();
  await db.delete(schema.prayerRequests).where(eq(schema.prayerRequests.id, id));
  revalidatePath("/admin/prayer");
  revalidatePath("/admin");
}
