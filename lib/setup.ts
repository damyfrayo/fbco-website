import "server-only";
import path from "node:path";
import { timingSafeEqual } from "node:crypto";
import { sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

/**
 * One-time setup for a fresh Neon database, used by /admin/setup:
 * creates every table (runs the SQL files in db/migrations) and lets the
 * person holding SETUP_TOKEN create the first admin. Locked once an admin exists.
 */
export function setupEnabled() {
  return Boolean(process.env.SETUP_TOKEN && process.env.SETUP_TOKEN.length >= 16);
}

export function checkSetupToken(given: string) {
  const expected = process.env.SETUP_TOKEN ?? "";
  if (!expected || !given) return false;
  const a = Buffer.from(given.trim());
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Apply any SQL migrations not yet recorded in the database. Safe to run again. */
export async function runMigrations() {
  const url = process.env.DATABASE_URL?.trim() ?? "";
  if (!/^postgres(ql)?:\/\//.test(url)) return; // local PGlite migrates itself on startup
  const { neon } = await import("@neondatabase/serverless");
  const { drizzle } = await import("drizzle-orm/neon-http");
  const { migrate } = await import("drizzle-orm/neon-http/migrator");
  const db = drizzle(neon(url));
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "db/migrations") });
}

export async function adminCount() {
  const db = await getDb();
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.adminUsers);
  return row?.n ?? 0;
}
