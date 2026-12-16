import type { PublicEvent } from "@/lib/events";
import type { Settings } from "@/lib/settings";
import { siteConfig } from "@/lib/site";

const DEFAULT_SITE_URL = "http://localhost:3000";

/** Normalize NEXT_PUBLIC_SITE_URL (strip accidental quotes/whitespace, ensure scheme) so new URL() never throws. */
export function normalizeSiteUrl(raw?: string): string {
  const cleaned = raw
    ?.trim()
    .replace(/^[“”"'‘’]+|[“”"'‘’]+$/g, "")
    .trim();
  if (!cleaned) return DEFAULT_SITE_URL;
  const withScheme = /^https?:\/\//i.test(cleaned)
    ? cleaned
    : `${cleaned.startsWith("localhost") ? "http" : "https"}://${cleaned}`;
  try {
    return new URL(withScheme).toString().replace(/\/$/, "");
  } catch {
    return DEFAULT_SITE_URL;
  }
}

/**
 * Absolute site origin, e.g. https://www.pccgindy.com.
 * Uses NEXT_PUBLIC_SITE_URL when set; otherwise falls back to the production
 * domain Vercel provides, so links and images in emails never point at localhost.
 */
export const SITE_URL = normalizeSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    (typeof window !== "undefined" ? window.location.origin : undefined),
);

export const abs = (path: string) =>
  path.startsWith("http")
    ? path
    : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

export const SITE_DESCRIPTION =
  "Prayer Centre Church of God (PCCG) Indianapolis: a Spirit-filled church in Indianapolis, Indiana, preaching salvation and praying for revival. Join us for Sunday worship, Bible study, prayer nights, counseling and community.";

export const SITE_KEYWORDS = [
  "Prayer Centre Church of God",
  "PCCG Indianapolis",
  "church in Indianapolis",
  "Indianapolis church",
  "Pentecostal church Indianapolis",
  "Nigerian church Indianapolis",
  "African church Indianapolis",
  "Bible study Indianapolis",
  "prayer meeting Indianapolis",
  "Pastor Victor Oluwamodede",
  "Prophet Samson Oluwamodede",
];

/** schema.org Church, rendered on the home page so search engines show a rich result. */
export function churchJsonLd(contact: Settings["contact"]) {
  return {
    "@context": "https://schema.org",
    "@type": "Church",
    "@id": `${SITE_URL}/#church`,
    name: siteConfig.name,
    alternateName: ["PCCG Indianapolis", "PCCG"],
    url: SITE_URL,
    logo: abs("/logo.png"),
    image: abs("/opengraph-image.jpg"),
    description: SITE_DESCRIPTION,
    sameAs: [
      contact.facebookUrl,
      contact.instagramUrl,
      contact.youtubeUrl,
      "https://prayercentrechurchofgod.org",
    ].filter(Boolean),
    address: {
      "@type": "PostalAddress",
      ...(contact.address
        ? { streetAddress: contact.address.split("\n")[0] }
        : {}),
      ...(/\b46\d{3}\b/.test(contact.address)
        ? { postalCode: contact.address.match(/\b46\d{3}\b/)![0] }
        : {}),
      addressLocality: "Indianapolis",
      addressRegion: "IN",
      addressCountry: "US",
    },
    ...(contact.phone ? { telephone: contact.phone } : {}),
    ...(contact.email ? { email: contact.email } : {}),
    ...(contact.mapUrl ? { hasMap: contact.mapUrl } : {}),
    employee: [
      {
        "@type": "Person",
        name: `${siteConfig.leaders.headPastor.title} ${siteConfig.leaders.headPastor.name}`,
        jobTitle:
          "Lead Pastor; Executive Director, International Operations and Administration",
      },
    ],
    parentOrganization: {
      "@type": "Organization",
      name: `${siteConfig.name} ${siteConfig.tagline}`,
      founder: {
        "@type": "Person",
        name: `${siteConfig.leaders.generalOverseer.title} ${siteConfig.leaders.generalOverseer.name}`,
      },
    },
  };
}

/** schema.org Event, so events can appear in Google's event listings. */
export function eventJsonLd(e: PublicEvent) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    startDate: e.startsAt,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: [abs(e.image)],
    description: e.summary || `${e.title} at ${siteConfig.name}, Indianapolis.`,
    url: abs(`/events/${e.slug}`),
    location: {
      "@type": "Place",
      name: e.location,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Indianapolis",
        addressRegion: "IN",
        addressCountry: "US",
      },
    },
    organizer: {
      "@type": "Organization",
      name: siteConfig.name,
      url: SITE_URL,
    },
    isAccessibleForFree: true,
  };
}

/** Safe <script type="application/ld+json"> payload (escapes "<" so content can't close the tag). */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
