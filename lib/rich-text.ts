import "server-only";
import { convert } from "html-to-text";
import sanitizeHtml from "sanitize-html";
import { CHURCH_IMAGE_OPTIONS } from "@/components/admin/church-image-options";
import { SITE_URL } from "@/lib/seo";

const allowedTags = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "blockquote",
  "h1",
  "h2",
  "h3",
  "pre",
  "code",
  "hr",
  "a",
  "span",
  "img",
];

const richTextTags = /<\/?(?:p|br|strong|b|em|i|u|s|ul|ol|li|blockquote|h[1-3]|pre|code|hr|a|span|img)\b/i;
const allowedImages = new Set(CHURCH_IMAGE_OPTIONS.map((image) => image.url));
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]!);

export function sanitizeInvitationBody(value: string, absoluteImageUrls = false) {
  const content = richTextTags.test(value)
    ? value
    : value
        .split(/\n{2,}/)
        .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
        .join("");

  const safeHtml = sanitizeHtml(content, {
    allowedTags,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      span: ["style"],
      img: ["src", "alt"],
    },
    allowedStyles: {
      span: {
        "font-size": [/^(12|14|16|18|20|24|32)px$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    exclusiveFilter: (frame) => frame.tag === "img" && !allowedImages.has(frame.attribs.src ?? ""),
  }).trim();

  if (!absoluteImageUrls) return safeHtml;
  return safeHtml.replace(
    /(<img\b[^>]*\bsrc=")(\/images\/church\/[a-z0-9-]+\.webp)(")/gi,
    (_match, prefix: string, src: string, suffix: string) => `${prefix}${SITE_URL}${src}${suffix}`,
  );
}

export function invitationBodyToText(html: string) {
  return convert(html, { wordwrap: 80 }).trim();
}
