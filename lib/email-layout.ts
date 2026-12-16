/**
 * The look of every email the church sends: a simple letter on a cream page
 * with the church name at the top and contact details at the bottom.
 *
 * Built with tables and inline styles so it renders the same in Gmail,
 * Outlook, Apple Mail and phone mail apps. No server-only imports, so the
 * admin composer can show an exact preview in the browser.
 */
import { gathering } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export type EmailFooterInfo = {
  address: string;
  phone: string;
  email: string;
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
};

/*
 * Quality bar: reads like a letter from the pastor that anyone can read on a
 * phone, with the date, time and place findable in two seconds.
 *
 * Colours come from the church logo: its deep navy ring and royal blue centre.
 * Checked against WCAG AA:
 *   TEXT   #1c1d24 on white   16.8:1  body text
 *   MUTED  #45484d on white    9.2:1  labels
 *   LINK   #2a5fa8 on white    6.4:1  links (the logo's royal blue)
 *   white  on NAVY #11103a    18.1:1  header and footer text
 *   SOFT   #c3cde6 on NAVY    11.4:1  secondary text on navy
 *   SKY    #9fb3e0 on NAVY     8.6:1  links on navy
 * Fonts: the website's own pair, so emails match the site. Inter for the letter
 * and Anton (uppercase) for the church name and headings. Apple Mail, iOS Mail
 * and Outlook for Mac load them; Gmail and others fall back to the system sans
 * and Impact.
 */
const NAVY = "#11103a";
const TEXT = "#1c1d24";
const MUTED = "#45484d";
const LINK = "#2a5fa8";
const SOFT = "#c3cde6";
const SKY = "#9fb3e0";
const LEDGER = "#d5dae3";
const BODY = "Inter,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
const DISPLAY = "Anton,Impact,'Arial Narrow',sans-serif";
const SANS = BODY;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Matches {{first_name}}, {{ first_name }}, {{FIRST_NAME}}. */
const FIRST_NAME_TAG = /\{\{\s*first_name\s*\}\}/gi;

/** Swap {{first_name}} for the person's first name (or "friend"). Escapes for HTML when asked. */
export function personalize(content: string, firstName: string | null | undefined, html = true) {
  const name = firstName?.trim() || "friend";
  return content.replace(FIRST_NAME_TAG, html ? esc(name) : name);
}

/**
 * A quote block holds the key details. It becomes a small ledger, like the
 * notices in a printed church bulletin: label on the left, detail on the right.
 */
function detailsLedger(inner: string) {
  const rows: string[] = [];
  const para = /<p[^>]*>([\s\S]*?)<\/p>/g;
  let m: RegExpExecArray | null;
  while ((m = para.exec(inner))) {
    const cell = m[1].trim();
    const labelled = cell.match(/^<strong>([\s\S]*?)<\/strong>\s*([\s\S]*)$/);
    const label = labelled?.[1].replace(/:\s*$/, "").trim();
    const value = labelled ? labelled[2].replace(/^:\s*/, "") : cell;
    const top = rows.length === 0 ? "" : `border-top:1px solid ${LEDGER};`;
    rows.push(
      label
        ? `<tr><td style="${top}padding:10px 16px 10px 0;width:116px;vertical-align:top;font-size:14px;color:${MUTED};">${label}</td><td style="${top}padding:10px 0;vertical-align:top;font-family:${BODY};font-size:16px;font-weight:600;color:${TEXT};">${value}</td></tr>`
        : `<tr><td colspan="2" style="${top}padding:10px 0;font-family:${BODY};font-size:16px;color:${TEXT};">${value}</td></tr>`,
    );
  }
  if (!rows.length) return `<p style="margin:0 0 16px;">${inner}</p>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 28px;border-top:2px solid ${NAVY};border-bottom:2px solid ${NAVY};font-family:${SANS};line-height:1.45;">${rows.join("")}</table>`;
}

function styleBody(html: string) {
  return html
    .replace(/<blockquote>([\s\S]*?)<\/blockquote>/g, (_m, inner: string) => detailsLedger(inner))
    .replace(/<p>/g, `<p style="margin:0 0 16px;">`)
    .replace(/<h2>/g, `<h2 style="margin:0 0 20px;font-family:${DISPLAY};font-size:32px;line-height:1.1;font-weight:normal;text-transform:uppercase;letter-spacing:0.5px;color:${NAVY};">`)
    .replace(/<h3>/g, `<h3 style="margin:24px 0 10px;font-family:${DISPLAY};font-size:22px;line-height:1.15;font-weight:normal;text-transform:uppercase;letter-spacing:0.5px;color:${NAVY};">`)
    .replace(/<ul>/g, `<ul style="margin:0 0 16px;padding-left:24px;">`)
    .replace(/<ol>/g, `<ol style="margin:0 0 16px;padding-left:24px;">`)
    .replace(/<li>/g, `<li style="margin:0 0 4px;">`)
    .replace(/<a /g, `<a style="color:${LINK};text-decoration:underline;" `)
    .replace(/<img /g, `<img style="display:block;max-width:100%;height:auto;margin:4px 0 20px;" `)
    .replace(/<hr>/g, `<div style="height:16px;line-height:16px;">&nbsp;</div>`);
}

/** Wraps a message body with the church name and logo on top and contact details underneath. */
export function renderChurchEmail(opts: {
  bodyHtml: string;
  footer: EmailFooterInfo;
  /** Short line some inboxes show next to the subject. */
  preheader?: string;
  unsubscribeUrl?: string;
}) {
  const { footer } = opts;
  const link = (href: string, label: string) => `<a href="${esc(href)}" style="color:${SKY};text-decoration:underline;">${label}</a>`;
  const contact = [
    footer.phone && link(`tel:${footer.phone.replace(/[^\d+]/g, "")}`, esc(footer.phone)),
    footer.email && link(`mailto:${footer.email}`, esc(footer.email)),
  ].filter(Boolean).join(" or ");
  const icon = (href: string | undefined, name: string, label: string) =>
    href
      ? `<td style="padding-right:12px;"><a href="${esc(href)}" title="${label}"><img src="${SITE_URL}/email/${name}.png" width="32" height="32" alt="${label}" style="display:block;border:0;width:32px;height:32px;"></a></td>`
      : "";
  const icons = [
    icon(footer.facebookUrl, "facebook", "Facebook"),
    icon(footer.instagramUrl, "instagram", "Instagram"),
    icon(footer.youtubeUrl, "youtube", "YouTube"),
  ].join("");
  const socialRow = icons
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0 0;"><tr>${icons}</tr></table>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<title>${esc(siteConfig.shortName)}</title>
</head>
<body style="margin:0;padding:0;background:${NAVY};">
${opts.preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${esc(opts.preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${NAVY};">
  <tr>
    <td align="center" style="padding:24px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
        <tr><td style="padding:0 26px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="vertical-align:middle;width:70px;padding-right:14px;">
            <img src="${SITE_URL}/email-logo.png" width="56" height="56" alt="" style="display:block;border:0;width:56px;height:56px;">
          </td>
          <td style="vertical-align:middle;font-family:${DISPLAY};font-size:22px;line-height:1.15;text-transform:uppercase;letter-spacing:0.5px;color:#ffffff;">
            ${esc(siteConfig.shortName)}<br><span style="font-family:${BODY};font-size:14px;text-transform:none;letter-spacing:0;color:${SOFT};">${esc(siteConfig.name)}</span>
          </td>
        </tr>
      </table>
        </td></tr>
      </table>
    </td>
  </tr>
  <tr>
    <td align="center" style="background:${NAVY};padding:0 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:6px;">
        <tr>
          <td style="padding:36px 26px 40px;font-family:${BODY};font-size:16px;line-height:1.65;color:${TEXT};">
            ${styleBody(opts.bodyHtml)}
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <tr>
    <td align="center" style="background:${NAVY};padding:28px 12px 36px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
        <tr>
          <td style="padding:0 26px;font-family:${SANS};font-size:14px;line-height:1.65;color:${SOFT};">
            <span style="color:#ffffff;">We meet at ${esc(footer.address).replace(/\n/g, ", ")}.</span><br>
            ${contact ? `Call or write to us at ${contact}.` : ""}
            ${socialRow}
            ${opts.unsubscribeUrl ? `<div style="padding-top:18px;">You get these emails because you signed up for church updates. ${link(opts.unsubscribeUrl, "Stop these emails")}.</div>` : ""}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/** Plain-text footer that goes with renderChurchEmail, for mail apps that show text only. */
export function churchEmailTextFooter(footer: EmailFooterInfo, unsubscribeUrl?: string) {
  const lines = [
    "--",
    `${siteConfig.name}, ${siteConfig.region}`,
    footer.address.replace(/\n/g, ", "),
    [footer.phone, footer.email].filter(Boolean).join(" | "),
  ];
  if (unsubscribeUrl) lines.push("", `Unsubscribe: ${unsubscribeUrl}`);
  return lines.filter((l) => l !== undefined).join("\n");
}

/* ------------------------------------------------------------------ */
/* Starter messages for the Invitations composer.                     */
/* Written to sound like a pastor's note, not a newsletter.           */
/* Square brackets mark the bits to fill in before sending.           */
/* ------------------------------------------------------------------ */

const pastor = `${siteConfig.leaders.seniorPastor.title} ${siteConfig.leaders.seniorPastor.name}`;
const sign = (closing: string) => `<p>${closing}<br>${pastor}<br>FBC Ojodu</p>`;
const sunday = gathering("sunday-service");
const bible = gathering("bible-study");
const prayer = gathering("prayer");
const VENUE = `<a href="https://www.google.com/maps/search/?api=1&amp;query=First+Baptist+Church+Ojodu+3%2F5+Church+Street+Ojodu+Lagos">3/5 Church Street, Ojodu Abiodun, by Berger bus stop, Lagos</a>`;
const details = (rows: [string, string][]) =>
  `<blockquote>${rows.map(([label, value]) => `<p><strong>${label}:</strong> ${value}</p>`).join("")}</blockquote>`;

export type InvitationTemplate = { id: string; label: string; subject: string; body: string };

export const INVITATION_TEMPLATES: InvitationTemplate[] = [
  {
    id: "program",
    label: "Special program",
    subject: "[Program name]: you are invited",
    body: [
      "<h2>[Program name]</h2>",
      "<p>Dear {{first_name}},</p>",
      "<p>We are holding [program name] at the church, and I wanted you to hear about it from me. [Say in one or two sentences what will happen and who will be ministering.]</p>",
      details([
        ["Date", "[Day, Month date]"],
        ["Time", "[Start time] to [end time]"],
        ["Venue", VENUE],
      ]),
      "<p>Members and guests are all welcome, so feel free to bring someone along. If getting there is a problem, reply to this email and we will sort out a ride for you.</p>",
      sign("God bless you,"),
    ].join(""),
  },
  {
    id: "sunday",
    label: "Sunday service",
    subject: "Will we see you on Sunday?",
    body: [
      "<p>Dear {{first_name}},</p>",
      "<p>I hope your week has been good to you. I just wanted to say we would love to have you with us in church this Sunday.</p>",
      details([
        ["Service", `${sunday.title}, ${sunday.day} at ${sunday.time}`],
        ["Venue", VENUE],
      ]),
      "<p>If you can, come a few minutes early. There is always someone at the door to say hello and help you find a seat. And if there is a friend or neighbour you have been meaning to bring along, this is a good week to do it.</p>",
      "<p>See you on Sunday.</p>",
      sign("God bless you,"),
    ].join(""),
  },
  {
    id: "prayer",
    label: "Prayer meeting",
    subject: `Prayer meeting this ${prayer.day}`,
    body: [
      "<p>Dear {{first_name}},</p>",
      `<p>We are gathering for prayer this ${prayer.day}, and you are welcome to join us.</p>`,
      details([
        ["Day", `${prayer.day}`],
        ["Time", prayer.time],
        ["Venue", VENUE],
      ]),
      "<p>Whatever you are carrying at the moment, bring it with you. We will be praying for our families, for work and finances, for healing and for our nation.</p>",
      "<p>If there is something you would like us to pray about and you cannot make it, reply to this email. Only the pastoral team will read it.</p>",
      sign("In His service,"),
    ].join(""),
  },
  {
    id: "welcome",
    label: "Welcome",
    subject: "Thank you for worshipping with us",
    body: [
      "<p>Dear {{first_name}},</p>",
      "<p>Thank you for coming to worship with us. It was a joy to have you, and I hope you felt at home.</p>",
      "<p>In case it helps, here is when we meet. You are welcome at any of them, and there is nothing to sign up for.</p>",
      details([
        [sunday.title, `${sunday.day}s, ${sunday.time}`],
        [bible.title, `${bible.day}s, ${bible.time}`],
        [prayer.title, `${prayer.day}s, ${prayer.time}`],
        ["Venue", VENUE],
      ]),
      "<p>If you have a question, would like to talk, or just need someone to pray with you, reply to this email. Someone from the church will get back to you.</p>",
      sign("With love,"),
    ].join(""),
  },
];
