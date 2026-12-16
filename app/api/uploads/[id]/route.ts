import { eq } from "drizzle-orm";
import { getDb, isDbConfigured, schema } from "@/db";

/** Serves an uploaded image. Uploads never change, so browsers and Vercel's CDN can keep them for a year. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !isDbConfigured()) return new Response("Not found", { status: 404 });

  const db = await getDb();
  const [file] = await db
    .select({ contentType: schema.uploads.contentType, data: schema.uploads.data })
    .from(schema.uploads)
    .where(eq(schema.uploads.id, id))
    .limit(1);
  if (!file) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      "Content-Length": String(file.data.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": "inline",
      // Belt and braces: even if a file were opened directly, it could not run scripts.
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
