import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCurrentAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

function csvCell(v: unknown) {
  const s = v == null ? "" : String(v);
  // Quote everything; neutralise spreadsheet formulas.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await getCurrentAdmin())) return new Response("Unauthorized", { status: 401 });
  const db = await getDb();
  const rows = await db.select().from(schema.members).orderBy(desc(schema.members.createdAt));
  const header = ["First name", "Last name", "Email", "Phone", "City", "First-time visitor", "Receives updates", "Joined"];
  const lines = rows.map((r) =>
    [r.firstName, r.lastName, r.email, r.phone, r.city, r.isFirstTimeVisitor ? "Yes" : "No", r.receiveUpdates ? "Yes" : "No", r.createdAt.toISOString()].map(csvCell).join(","),
  );
  const body = [header.map(csvCell).join(","), ...lines].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="fbc-ojodu-members-${date}.csv"`,
    },
  });
}
