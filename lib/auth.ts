import "server-only";
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const COOKIE = "pccg_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/* ---------- passwords (scrypt) ---------- */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [alg, saltB64, hashB64] = stored.split("$");
  if (alg !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

/* ---------- signed session cookie ---------- */
function secret() {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV !== "production") return "dev-only-insecure-secret-change-me";
  throw new Error("AUTH_SECRET is missing. Generate one with: openssl rand -base64 32");
}

/** False when AUTH_SECRET is missing in production (sign-in can't work). */
export function isAuthConfigured() {
  try {
    secret();
    return true;
  } catch {
    return false;
  }
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export async function createSession(adminId: string) {
  const payload = Buffer.from(JSON.stringify({ uid: adminId, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  const store = await cookies();
  store.set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

async function readSession(): Promise<string | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof uid === "string" && Date.now() < exp ? uid : null;
  } catch {
    return null;
  }
}

export async function getCurrentAdmin() {
  const uid = await readSession();
  if (!uid) return null;
  const db = await getDb();
  const admin = await db.query.adminUsers.findFirst({ where: eq(schema.adminUsers.id, uid) });
  return admin ? { id: admin.id, name: admin.name, email: admin.email, role: admin.role } : null;
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** Like requireAdmin, but only for the "admin" role (team management). Editors are sent to the dashboard. */
export async function requireFullAdmin() {
  const admin = await requireAdmin();
  if (admin.role !== "admin") redirect("/admin");
  return admin;
}
