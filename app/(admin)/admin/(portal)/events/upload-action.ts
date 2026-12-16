"use server";

import { requireAdmin } from "@/lib/auth";
import { storeImage } from "@/lib/uploads";

export type UploadResult = { url: string } | { error: string };

export async function uploadEventImage(formData: FormData): Promise<UploadResult> {
  const admin = await requireAdmin();
  const result = await storeImage(formData.get("file"), admin.id);
  return "error" in result ? result : { url: result.url };
}
