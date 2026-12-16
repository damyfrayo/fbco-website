import "server-only";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, isDbConfigured, schema } from "@/db";

/* Admin-editable site settings, stored as JSON in the site_settings table. */

const day = z.enum([
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]);

export const contactSchema = z.object({
  // Address as listed for PCCG Indianapolis on prayercentrechurchofgod.org/contact-us
  address: z
    .string()
    .trim()
    .max(300)
    .default("3821 West 34th Street\nIndianapolis, IN 46222"),
  // Temporary: Maryland branch phone until Indianapolis has its own (edit in Admin > Settings)
  phone: z.string().trim().max(40).default("+1 (443) 505-1455"),
  email: z.string().trim().max(120).default("contact@pccgindy.com"),
  mapUrl: z
    .string()
    .trim()
    .max(500)
    .default(
      "https://www.google.com/maps/search/?api=1&query=3821+West+34th+Street+Indianapolis+IN+46222",
    ),
  // Social links (footer + contact page). Empty = hidden.
  facebookUrl: z
    .string()
    .trim()
    .max(300)
    .default("https://www.facebook.com/prayercentreonline"),
  instagramUrl: z
    .string()
    .trim()
    .max(300)
    .default("https://www.instagram.com/pccgusa/"),
  youtubeUrl: z
    .string()
    .trim()
    .max(300)
    .default("https://www.youtube.com/@PCCGTV"),
});

export const givingSchema = z.object({
  intro: z
    .string()
    .trim()
    .max(600)
    .default("Your generosity keeps blessing lives. Thank you for giving."),
  onlineUrl: z.string().trim().max(500).default(""),
  onlineLabel: z.string().trim().max(60).default("Give online"),
  otherWays: z.string().trim().max(2000).default(""),
});

export const counselingSchema = z.object({
  enabled: z.boolean().default(false),
  slots: z
    .array(
      z.object({ day, start: z.string().max(10), end: z.string().max(10) }),
    )
    .max(14)
    .default([]),
  location: z.string().trim().max(200).default(""),
  howToBook: z.string().trim().max(1000).default(""),
  note: z.string().trim().max(1000).default(""),
  pastorName: z.string().trim().max(120).default("our Resident Pastor"),
  pastorPhone: z.string().trim().max(40).default(""),
  pastorEmail: z.string().trim().max(120).default(""),
});

/** Replacement photos for sections of the site, by key (see lib/site-images.ts). */
export const imagesSchema = z.record(z.string(), z.string()).default({});

const SCHEMAS = {
  images: imagesSchema,
  contact: contactSchema,
  giving: givingSchema,
  counseling: counselingSchema,
} as const;
export type SettingKey = keyof typeof SCHEMAS;
export type Settings = { [K in SettingKey]: z.infer<(typeof SCHEMAS)[K]> };
export const DAYS = day.options;

/** Read a setting, always returning a complete value (defaults if missing or no database). */
export async function getSetting<K extends SettingKey>(
  key: K,
): Promise<Settings[K]> {
  const parser = SCHEMAS[key];
  if (!isDbConfigured()) return parser.parse({}) as Settings[K];
  try {
    const db = await getDb();
    const row = await db.query.siteSettings.findFirst({
      where: eq(schema.siteSettings.key, key),
    });
    const parsed = parser.safeParse(row?.value ?? {});
    return (parsed.success ? parsed.data : parser.parse({})) as Settings[K];
  } catch (err) {
    console.error(`getSetting(${key}) failed`, err);
    return parser.parse({}) as Settings[K];
  }
}

export async function saveSetting<K extends SettingKey>(
  key: K,
  value: Settings[K],
) {
  const parsed = SCHEMAS[key].parse(value);
  const db = await getDb();
  await db
    .insert(schema.siteSettings)
    .values({ key, value: parsed })
    .onConflictDoUpdate({
      target: schema.siteSettings.key,
      set: { value: parsed, updatedAt: new Date() },
    });
}
