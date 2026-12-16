"use server";

import { z } from "zod";
import { getDb, schema } from "@/db";
import { memberRegistrationSchema } from "@/lib/validators";
import {
  checkFormToken,
  clientIp,
  hasSpamContent,
  isRecaptchaEnabled,
  rateLimit,
  verifyRecaptcha,
  verifyTurnstile,
} from "@/lib/spam";

export type JoinState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<string, string>>;
  /** Echo of submitted values so the form can repopulate after an error. */
  values?: Record<string, string | boolean>;
};

export async function registerMember(_prev: JoinState, formData: FormData): Promise<JoinState> {
  // 1. Honeypot: real people never fill this hidden field. Pretend it worked.
  if (formData.get("website")) return { status: "success", message: "Thank you!" };

  const str = (k: string) => (formData.get(k) as string | null) ?? undefined;
  const values = {
    firstName: str("firstName") ?? "",
    lastName: str("lastName") ?? "",
    email: str("email") ?? "",
    phone: str("phone") ?? "",
    city: str("city") ?? "",
    isFirstTimeVisitor: formData.get("isFirstTimeVisitor") === "on",
    receiveUpdates: formData.get("receiveUpdates") === "on",
  };
  // 2. Time trap: the signed timestamp issued with the page.
  const token = checkFormToken(formData.get("_t"));
  if (token === "invalid" || token === "too-fast") return { status: "success", message: "Thank you!" };
  if (token === "expired") {
    return { status: "error", message: "This form has been open a while. Please refresh the page and try again.", values };
  }

  // 3. Links or markup in names: classic spam signature.
  if (hasSpamContent(values.firstName, values.lastName, values.city)) {
    return { status: "error", message: "Please remove links from your name and city.", values };
  }

  // 4. Rate limit: 5 registrations per IP per hour.
  const ip = await clientIp();
  if (!(await rateLimit(`join:${ip}`, 5, 60 * 60))) {
    return { status: "error", message: "Too many attempts from your connection. Please try again in an hour.", values };
  }

  // 5. Verify the configured CAPTCHA provider. reCAPTCHA takes precedence over Turnstile.
  if (isRecaptchaEnabled()) {
    if (!(await verifyRecaptcha(formData.get("g-recaptcha-response"), ip))) {
      return { status: "error", message: "Please complete the reCAPTCHA check and try again.", values };
    }
  } else if (!(await verifyTurnstile(formData.get("cf-turnstile-response"), ip))) {
    return { status: "error", message: "Please complete the security check and try again.", values };
  }

  const parsed = memberRegistrationSchema.safeParse({
    firstName: str("firstName"),
    lastName: str("lastName"),
    email: str("email"),
    phone: str("phone"),
    city: str("city"),
    isFirstTimeVisitor: formData.get("isFirstTimeVisitor") === "on",
    receiveUpdates: formData.get("receiveUpdates") === "on",
  });

  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      values,
      fieldErrors: Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v?.[0]])),
    };
  }

  if (!process.env.DATABASE_URL) {
    return { status: "error", message: "Registration isn't connected yet - please try again soon.", values };
  }

  try {
    const db = await getDb();
    const rows = await db
      .insert(schema.members)
      .values(parsed.data)
      .onConflictDoNothing({ target: schema.members.email })
      .returning({ id: schema.members.id });

    if (rows.length === 0) {
      return { status: "success", message: `You're already registered, ${parsed.data.firstName} - welcome back!` };
    }
  } catch (err) {
    console.error("registerMember failed", err);
    return { status: "error", message: "Something went wrong on our side. Please try again.", values };
  }

  return { status: "success", message: `Welcome to the family, ${parsed.data.firstName}! We'll be in touch.` };
}
