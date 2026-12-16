import { churchEmailTextFooter, renderChurchEmail, type EmailFooterInfo } from "@/lib/email-layout";

/**
 * Minimal email sender using Resend's HTTP API (https://resend.com).
 * Set RESEND_API_KEY and EMAIL_FROM (e.g. "PCCG Indianapolis <no-reply@yourdomain.org>").
 * Without them, nothing is sent and callers fall back to showing a copyable link.
 */
export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmailDetailed(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
  scheduledAt?: Date;
  idempotencyKey: string;
}): Promise<{ id: string } | { error: string }> {
  if (!isEmailConfigured()) return { error: "Email sending is not configured." };

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": opts.idempotencyKey,
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [opts.to],
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
        ...(opts.scheduledAt ? { scheduled_at: opts.scheduledAt.toISOString() } : {}),
      }),
    });
    const payload = (await res.json().catch(() => null)) as
      | { id?: string; message?: string; name?: string }
      | null;
    if (!res.ok) {
      console.error("sendEmailDetailed failed", res.status, payload?.message);
      return { error: "This email could not be queued for delivery." };
    }
    if (!payload?.id) {
      console.error("sendEmailDetailed returned no email ID", payload);
      return { error: "The email delivery service did not confirm this message." };
    }
    return { id: payload.id };
  } catch (err) {
    console.error("sendEmailDetailed failed", err);
    return { error: "The email delivery service could not be reached. Please try again later." };
  }
}

export async function sendEmail(opts: { to: string; subject: string; html: string; text: string }): Promise<boolean> {
  if (!isEmailConfigured()) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [opts.to], subject: opts.subject, html: opts.html, text: opts.text }),
    });
    if (!res.ok) console.error("sendEmail failed", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("sendEmail failed", err);
    return false;
  }
}

/** Invitation to help run the website's admin portal. */
export function adminInviteEmail(p: {
  name?: string | null;
  inviter?: string | null;
  role: string;
  link: string;
  expires: string;
  footer: EmailFooterInfo;
}) {
  const first = p.name?.trim().split(/\s+/)[0];
  const hello = first ? `Hi ${first},` : "Hello,";
  const who = p.inviter ? `${p.inviter} has added you` : "You have been added";
  const role = p.role === "admin" ? "an admin" : "an editor";
  const bodyText = `${hello}\n\n${who} as ${role} on the PCCG Indianapolis website, so you can help keep events, members and church details up to date.\n\nTo get started, open the link below and choose a password. It works once and is valid until ${p.expires}.\n\n${p.link}\n\nIf this was not meant for you, you can ignore this email and nothing will change.\n\nThank you for serving.`;
  const button = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 24px;"><tr><td style="background:#11103a;border-radius:6px;"><a href="${esc(p.link)}" style="display:inline-block;padding:12px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;">Set up my account</a></td></tr></table>`;
  const bodyHtml = [
    `<p>${esc(hello)}</p>`,
    `<p>${esc(who)} as <strong>${role}</strong> on the PCCG Indianapolis website, so you can help keep events, members and church details up to date.</p>`,
    `<p>To get started, choose a password using the button below. The link works once and is valid until ${esc(p.expires)}.</p>`,
    button,
    `<p style="font-size:13px;color:#6b6a7d;">If the button does not open, copy this into your browser:<br><span style="word-break:break-all;">${esc(p.link)}</span></p>`,
    `<p>If this was not meant for you, you can ignore this email and nothing will change.</p>`,
    `<p>Thank you for serving.</p>`,
  ].join("");
  return {
    subject: "Your access to the PCCG Indianapolis website",
    text: `${bodyText}\n\n${churchEmailTextFooter(p.footer)}`,
    html: renderChurchEmail({ bodyHtml, footer: p.footer, preheader: "Choose a password to start helping with the church website." }),
  };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
