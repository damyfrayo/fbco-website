import "server-only";
import { cache } from "react";
import { getSetting } from "@/lib/settings";
import { isAllowedImageUrl, pickImage, type ImageOverrides } from "@/lib/site-images";

/** Saved photo replacements, read once per request. */
export const getImageOverrides = cache(async (): Promise<ImageOverrides> => {
  const saved = await getSetting("images");
  return Object.fromEntries(Object.entries(saved).filter(([, url]) => isAllowedImageUrl(url)));
});

/** Returns a lookup: img("about.banner") gives the photo to show there. */
export async function siteImages() {
  const overrides = await getImageOverrides();
  return (key: string) => pickImage(overrides, key);
}
