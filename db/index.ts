import "server-only";
import path from "node:path";
import { mkdirSync } from "node:fs";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { SEED_EVENTS } from "./seed-data";

export type DB = NeonHttpDatabase<typeof schema>;

/**
 * DATABASE_URL decides the driver:
 * - postgres(ql)://...      -> Neon (serverless HTTP driver). Use this in production.
 * - pglite://<folder>       -> PGlite, a local Postgres in a folder (development / testing).
 * - not set (development)   -> PGlite in .data/pglite, so the site and admin work with no setup.
 * - not set (production)    -> no database; public pages fall back to defaults.
 */
function resolveUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  if (url) return url;
  if (process.env.NODE_ENV !== "production") return "pglite://.data/pglite";
  return null;
}

export function isDbConfigured() {
  return resolveUrl() !== null;
}

// Keep one connection across hot reloads in development.
const globalForDb = globalThis as unknown as { __pccgDb?: Promise<DB> };

export function getDb(): Promise<DB> {
  if (!globalForDb.__pccgDb) {
    globalForDb.__pccgDb = connect().catch((err) => {
      globalForDb.__pccgDb = undefined;
      throw err;
    });
  }
  return globalForDb.__pccgDb;
}

async function connect(): Promise<DB> {
  const url = resolveUrl();
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and add your Neon connection string.");

  if (url.startsWith("pglite://")) {
    const dir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), url.slice("pglite://".length));
    mkdirSync(dir, { recursive: true });
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    const pg = new PGlite(dir);
    const db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: path.join(process.cwd(), "db/migrations") });
    await ensureNewTables(pg);
    // Fresh local database: add the sample events once so the site isn't empty.
    const seeded = await db.query.siteSettings.findFirst({ where: (t, { eq }) => eq(t.key, "_seeded") });
    if (!seeded) {
      await db.insert(schema.events).values(SEED_EVENTS).onConflictDoNothing();
      await db.insert(schema.siteSettings).values({ key: "_seeded", value: true });
    }
    return db as unknown as DB;
  }

  const { neon } = await import("@neondatabase/serverless");
  const { drizzle } = await import("drizzle-orm/neon-http");
  const client = neon(url);
  // Only patch in newer tables on a database that already has the core tables.
  // A brand-new Neon database is set up by /admin/setup (which runs every migration);
  // creating some tables here first would make those migrations fail.
  const ready = (await client.query(`SELECT to_regclass('public.admin_users') AS t`)) as { t: string | null }[];
  if (ready[0]?.t) await ensureNewTables(client);
  return drizzle(client, { schema });
}

/**
 * Self-healing schema for tables added after the first deploy (rate_limits, admin_invites, prayer_requests),
 * plus a one-time swap of old stock event photos for real church photos.
 * Neon databases set up with `db:push` can't run `db:migrate` cleanly, so the app creates
 * any missing newer tables itself. Every statement is idempotent; runs once per server instance.
 */
async function ensureNewTables(client: { query: (q: string) => Promise<unknown> }) {
  const statements = [
    `CREATE TABLE IF NOT EXISTS "uploads" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "content_type" text NOT NULL,
  "data" bytea NOT NULL,
  "size" integer NOT NULL,
  "width" integer,
  "height" integer,
  "uploaded_by" uuid REFERENCES "admin_users"("id") ON DELETE SET NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
)`,
    `ALTER TYPE "invitation_status" ADD VALUE IF NOT EXISTS 'scheduled'`,
    `ALTER TYPE "invitation_status" ADD VALUE IF NOT EXISTS 'partial'`,
    `ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "image_url" text`,
    `ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "scheduled_at" timestamp with time zone`,
    `CREATE TABLE IF NOT EXISTS "invitation_recipients" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "invitation_id" uuid NOT NULL REFERENCES "invitations"("id") ON DELETE CASCADE,
      "email" text NOT NULL,
      "first_name" text NOT NULL,
      "last_name" text NOT NULL,
      "status" text DEFAULT 'pending' NOT NULL,
      "resend_email_id" text,
      "error" text,
      "sent_at" timestamp with time zone,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS "prayer_requests" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "name" text,
      "email" text,
      "phone" text,
      "request" text NOT NULL,
      "wants_contact" boolean DEFAULT false NOT NULL,
      "status" text DEFAULT 'new' NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS "rate_limits" (
      "key" text PRIMARY KEY NOT NULL,
      "count" integer DEFAULT 0 NOT NULL,
      "reset_at" timestamp with time zone NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS "admin_invites" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "email" text NOT NULL,
      "name" text,
      "role" "admin_role" DEFAULT 'editor' NOT NULL,
      "token_hash" text NOT NULL UNIQUE,
      "invited_by" uuid REFERENCES "admin_users"("id") ON DELETE SET NULL,
      "expires_at" timestamp with time zone NOT NULL,
      "accepted_at" timestamp with time zone,
      "revoked_at" timestamp with time zone,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    )`,
  ];
  for (const q of statements) {
    try {
      await client.query(q);
    } catch (err) {
      console.error("ensureNewTables failed (run `npm run db:migrate` or `npm run db:push`)", err);
    }
  }
}

export { schema };
