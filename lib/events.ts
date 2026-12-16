import "server-only";
import { and, asc, desc, eq, gte } from "drizzle-orm";
import { getDb, isDbConfigured, schema } from "@/db";
import type { ChurchEvent } from "@/db/schema";

export type PublicEvent = {
  slug: string;
  title: string;
  category: string;
  startsAt: string;
  location: string;
  image: string;
  summary: string;
};

const FALLBACK_IMAGE = "/images/church/sunday-service.webp";

function toPublic(e: ChurchEvent): PublicEvent {
  return {
    slug: e.slug,
    title: e.title,
    category: e.category || "Event",
    startsAt: e.startsAt.toISOString(),
    location: e.location || "PCCG Indianapolis",
    image: e.imageUrl || FALLBACK_IMAGE,
    summary: e.description || "",
  };
}

/** Published events that haven't finished yet, soonest first. */
export async function getUpcomingEvents(limit?: number): Promise<PublicEvent[]> {
  if (!isDbConfigured()) return [];
  try {
    const db = await getDb();
    const since = new Date(Date.now() - 6 * 60 * 60 * 1000); // keep today's events visible for a few hours
    const rows = await db
      .select()
      .from(schema.events)
      .where(and(eq(schema.events.isPublished, true), gte(schema.events.startsAt, since)))
      .orderBy(desc(schema.events.isFeatured), asc(schema.events.startsAt))
      .limit(limit ?? 100);
    return rows.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime()).map(toPublic);
  } catch (err) {
    console.error("getUpcomingEvents failed", err);
    return [];
  }
}

export async function getPublishedEvent(slug: string): Promise<PublicEvent | null> {
  if (!isDbConfigured()) return null;
  try {
    const db = await getDb();
    const row = await db.query.events.findFirst({
      where: and(eq(schema.events.slug, slug), eq(schema.events.isPublished, true)),
    });
    return row ? toPublic(row) : null;
  } catch (err) {
    console.error("getPublishedEvent failed", err);
    return null;
  }
}
