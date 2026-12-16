"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getSetting, saveSetting } from "@/lib/settings";
import { SLOT_BY_KEY, isAllowedImageUrl } from "@/lib/site-images";
import { storeImage } from "@/lib/uploads";

export type SitePhotoResult = { ok: true; url: string } | { ok: false; error: string };

function refreshSite() {
  revalidatePath("/", "layout");
}

/** Puts a photo (already uploaded, or one of the church photos) into a section. */
export async function setSitePhoto(key: string, url: string): Promise<SitePhotoResult> {
  await requireAdmin();
  if (!SLOT_BY_KEY.has(key)) return { ok: false, error: "That section no longer exists." };
  if (!isAllowedImageUrl(url)) return { ok: false, error: "That photo can't be used." };
  const current = await getSetting("images");
  const slot = SLOT_BY_KEY.get(key)!;
  const next = { ...current };
  if (url === slot.default) delete next[key];
  else next[key] = url;
  await saveSetting("images", next);
  refreshSite();
  return { ok: true, url };
}

/** Uploads a new photo and puts it straight into the section. */
export async function uploadSitePhoto(key: string, formData: FormData): Promise<SitePhotoResult> {
  const admin = await requireAdmin();
  const slot = SLOT_BY_KEY.get(key);
  if (!slot) return { ok: false, error: "That section no longer exists." };
  const stored = await storeImage(formData.get("file"), admin.id, slot.shape === "banner" ? 2400 : 1800);
  if ("error" in stored) return { ok: false, error: stored.error };
  return setSitePhoto(key, stored.url);
}

/** Goes back to the photo the site shipped with. */
export async function resetSitePhoto(key: string): Promise<SitePhotoResult> {
  await requireAdmin();
  const slot = SLOT_BY_KEY.get(key);
  if (!slot) return { ok: false, error: "That section no longer exists." };
  const current = await getSetting("images");
  const next = { ...current };
  delete next[key];
  await saveSetting("images", next);
  refreshSite();
  return { ok: true, url: slot.default };
}
