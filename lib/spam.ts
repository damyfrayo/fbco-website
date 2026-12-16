import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

/**
 * Spam and abuse protection for public forms and admin sign-in.
 *
 * Layers (cheapest first):
 *  1. Honeypot field: a hidden input real people never fill.
 *  2. Time trap: a signed timestamp issued with the page. Bots that post instantly,
 *     replay an old form or forge the field are rejected.
 *  3. Content checks: links or markup in name fields are a classic spam signature.
 *  4. Rate limiting per IP (and per email for sign-in), stored in the database so it
 *     works across serverless instances.
 *  5. CAPTCHA verification (optional): Google reCAPTCHA is used when configured,
 *     otherwise Cloudflare Turnstile is used when configured.
 *
 * Rate limiting fails open if its database is unavailable. Configured CAPTCHA
 * verification fails closed if keys or verification services are unavailable.
 */

/* ---------- client IP ---------- */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || h.get("x-real-ip") || "unknown";
}

/* ---------- time trap ---------- */
const MIN_FILL_MS = 2_500; // nobody completes the form in under 2.5 s
const MAX_AGE_MS = 24 * 60 * 60 * 1000; // a form left open for a day must be reloaded

function formSecret() {
  return process.env.AUTH_SECRET || "pccg-form-token";
}

function sign(payload: string) {
  return createHmac("sha256", formSecret()).update(`form:${payload}`).digest("base64url");
}

/** Issue a token when rendering a form; put it in a hidden `_t` input. */
export function issueFormToken(now = Date.now()) {
  const ts = String(now);
  return `${ts}.${sign(ts)}`;
}

export type TokenCheck = "ok" | "too-fast" | "expired" | "invalid";

export function checkFormToken(token: unknown, now = Date.now()): TokenCheck {
  if (typeof token !== "string" || !token.includes(".")) return "invalid";
  const [ts, mac] = token.split(".", 2);
  const expected = Buffer.from(sign(ts));
  const actual = Buffer.from(mac);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return "invalid";
  const age = now - Number(ts);
  if (!Number.isFinite(age) || age < 0) return "invalid";
  if (age < MIN_FILL_MS) return "too-fast";
  if (age > MAX_AGE_MS) return "expired";
  return "ok";
}

/* ---------- content heuristics ---------- */
const LINKISH = /(https?:\/\/|www\.|\.(com|net|ru|xyz|top|info|biz)\b|<[a-z/]|\[url)/i;

/** True when a short, human field (a name, a city) contains links or markup. */
export function hasSpamContent(...fields: (string | undefined)[]) {
  return fields.some((f) => !!f && LINKISH.test(f));
}

/* ---------- rate limiting ---------- */
/**
 * Fixed-window counter. Returns true when the action is allowed.
 * One atomic upsert per call; resets the window once it has passed.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  try {
    const db = await getDb();
    const resetAt = new Date(Date.now() + windowSeconds * 1000);
    const t = schema.rateLimits;
    const [row] = await db
      .insert(t)
      .values({ key, count: 1, resetAt })
      .onConflictDoUpdate({
        target: t.key,
        set: {
          count: sql`CASE WHEN ${t.resetAt} < now() THEN 1 ELSE ${t.count} + 1 END`,
          resetAt: sql`CASE WHEN ${t.resetAt} < now() THEN ${resetAt.toISOString()}::timestamptz ELSE ${t.resetAt} END`,
        },
      })
      .returning({ count: t.count });
    return (row?.count ?? 1) <= limit;
  } catch (err) {
    console.error("rateLimit unavailable, allowing request", err);
    return true;
  }
}

/** Clear a counter, e.g. after a successful sign-in. */
export async function resetRateLimit(key: string) {
  try {
    const db = await getDb();
    await db.delete(schema.rateLimits).where(sql`${schema.rateLimits.key} = ${key}`);
  } catch {
    /* non-critical */
  }
}

/* ---------- Google reCAPTCHA (optional) ---------- */
export function isRecaptchaEnabled() {
  return Boolean(
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || process.env.RECAPTCHA_SECRET_KEY,
  );
}

export async function verifyRecaptcha(token: unknown, ip: string): Promise<boolean> {
  if (!isRecaptchaEnabled()) return true;
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!siteKey || !secretKey) {
    console.error("reCAPTCHA is enabled but its site or secret key is missing");
    return false;
  }
  if (typeof token !== "string" || !token) {
    return false;
  }
  try {
    const body = new URLSearchParams({
      secret: secretKey,
      response: token,
    });
    if (ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      body,
    });
    if (!res.ok) {
      console.error("reCAPTCHA verification returned HTTP", res.status);
      return false;
    }
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (err) {
    console.error("reCAPTCHA verification failed", err);
    return false;
  }
}

/* ---------- Cloudflare Turnstile (optional fallback) ---------- */
export function isTurnstileEnabled() {
  return Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
}

export async function verifyTurnstile(token: unknown, ip: string): Promise<boolean> {
  if (!isTurnstileEnabled()) return true;
  if (typeof token !== "string" || !token) return false;
  try {
    const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token });
    if (ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (err) {
    console.error("Turnstile verification failed", err);
    return false;
  }
}
