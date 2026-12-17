"use server";

import { z } from "zod";
import { getDb, isDbConfigured, schema } from "@/db";
import { prayerRequestSchema } from "@/lib/validators";
import { sendEmail } from "@/lib/email";
import { getSetting } from "@/lib/settings";
import {
  checkFormToken,
  clientIp,
  hasSpamContent,
  isRecaptchaEnabled,
  rateLimit,
  verifyRecaptcha,
  verifyTurnstile,
} from "@/lib/spam";

export type PrayerState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<string, string>>;
  values?: Record<string, string | boolean>;
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function submitPrayerRequest(_prev: PrayerState, formData: FormData): Promise<PrayerState> {
  // Honeypot: real people never fill this hidden field.
  if (formData.get("website")) return { status: "success" };

  const str = (k: string) => (formData.get(k) as string | null) ?? undefined;
  const values = {
    name: str("name") ?? "",
    email: str("email") ?? "",
    phone: str("phone") ?? "",
    request: str("request") ?? "",
    wantsContact: formData.get("wantsContact") === "on",
  };

  const token = checkFormToken(formData.get("_t"));
  if (token === "invalid" || token === "too-fast") return { status: "success" };
  if (token === "expired") return { status: "error", message: "This page has been open a while. Please refresh and try again.", values };
  if (hasSpamContent(values.name)) return { status: "error", message: "Please remove links from your name.", values };

  const ip = await clientIp();
  if (!(await rateLimit(`prayer:${ip}`, 5, 60 * 60))) {
    return { status: "error", message: "Too many requests from your connection. Please try again in an hour.", values };
  }
  if (isRecaptchaEnabled()) {
    if (!(await verifyRecaptcha(formData.get("g-recaptcha-response"), ip))) {
      return { status: "error", message: "Please complete the reCAPTCHA check and try again.", values };
    }
  } else if (!(await verifyTurnstile(formData.get("cf-turnstile-response"), ip))) {
    return { status: "error", message: "Please complete the security check and try again.", values };
  }

  const parsed = prayerRequestSchema.safeParse(values);
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      values,
      fieldErrors: Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v?.[0]])),
    };
  }

  if (!isDbConfigured()) return { status: "error", message: "Prayer requests aren't connected yet. Please try again soon.", values };

  try {
    const db = await getDb();
    await db.insert(schema.prayerRequests).values(parsed.data);
  } catch (err) {
    console.error("submitPrayerRequest failed", err);
    return { status: "error", message: "Something went wrong on our side. Please try again.", values };
  }

  // Let the church know by email when email sending is set up (optional).
  try {
    const contact = await getSetting("contact");
    if (contact.email) {
      const d = parsed.data;
      const who = d.name || "Someone";
      const reach = [d.email, d.phone].filter(Boolean).join(" / ");
      await sendEmail({
        to: contact.email,
        subject: `New prayer request from ${who}`,
        text: `${who} sent a prayer request:\n\n${d.request}\n\n${d.wantsContact ? `They would like to be contacted: ${reach}` : "They did not ask to be contacted."}\n\nSee all requests in Admin > Prayer requests.`,
        html: `<p><strong>${esc(who)}</strong> sent a prayer request:</p><blockquote>${esc(d.request).replace(/\n/g, "<br>")}</blockquote><p>${d.wantsContact ? `They would like to be contacted: ${esc(reach)}` : "They did not ask to be contacted."}</p><p>See all requests in Admin &gt; Prayer requests.</p>`,
      });
    }
  } catch (err) {
    console.error("prayer request email failed", err);
  }

  return { status: "success" };
}
