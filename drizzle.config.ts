import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./db/migrations",
  dialect: "postgresql",
  // `generate` needs no connection; `migrate` / `push` / `studio` use your Neon URL.
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgresql://localhost/placeholder",
  },
});
