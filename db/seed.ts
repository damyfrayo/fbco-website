/**
 * Seed sample events into Neon:  npm run db:seed
 * (A local PGlite database seeds itself automatically.)
 */
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { SEED_EVENTS } from "./seed-data";

config({ path: ".env.local" });

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url || url.startsWith("pglite://")) throw new Error("Set DATABASE_URL to your Neon connection string in .env.local");
  const db = drizzle(neon(url), { schema });
  const rows = await db.insert(schema.events).values(SEED_EVENTS).onConflictDoNothing().returning({ id: schema.events.id });
  console.log(`Inserted ${rows.length} sample events.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
