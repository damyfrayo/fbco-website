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
 * Absolute site origin, e.g. https://fbcojodu.org.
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
  "First Baptist Church, Ojodu: a Baptist church by Berger bus stop in Ojodu, Lagos, extending the love of Christ to all nations by preaching the Gospel and through discipleship. Join us for Sunday School, Sunday Service, Bible Study, prayer meetings and community.";

export const SITE_KEYWORDS = [
  "First Baptist Church Ojodu",
  "FBC Ojodu",
  "Baptist church Ojodu",
  "church in Ojodu",
  "church near Berger Lagos",
  "Baptist church Lagos",
  "Nigerian Baptist Convention",
  "Bible study Ojodu",
  "Sunday service Ojodu",
  "Rev'd Dr. Godwin Samson Ayandare",
];

/** schema.org Church, rendered on the home page so search engines show a rich result. */
export function churchJsonLd(contact: Settings["contact"]) {
  return {
    "@context": "https://schema.org",
    "@type": "Church",
    "@id": `${SITE_URL}/#church`,
    name: siteConfig.name,
    alternateName: ["FBC Ojodu", "First Baptist Church Ojodu", "The Loving People"],
    url: SITE_URL,
    logo: abs("/logo.png"),
    image: abs("/opengraph-image.jpg"),
    description: SITE_DESCRIPTION,
    sameAs: [
      contact.facebookUrl,
      contact.instagramUrl,
      contact.youtubeUrl,
      "https://fbcojodu.org",
    ].filter(Boolean),
    address: {
      "@type": "PostalAddress",
      ...(contact.address
        ? { streetAddress: contact.address.split("\n")[0] }
        : {}),
      addressLocality: "Ojodu",
      addressRegion: "Lagos",
      addressCountry: "NG",
    },
    ...(contact.phone ? { telephone: contact.phone } : {}),
    ...(contact.email ? { email: contact.email } : {}),
    ...(contact.mapUrl ? { hasMap: contact.mapUrl } : {}),
    employee: [
      {
        "@type": "Person",
        name: `${siteConfig.leaders.seniorPastor.title} ${siteConfig.leaders.seniorPastor.name}`,
        jobTitle: "Senior Pastor",
      },
      {
        "@type": "Person",
        name: `${siteConfig.leaders.pastorWife.title} ${siteConfig.leaders.pastorWife.name}`,
        jobTitle: "Pastor",
      },
    ],
    foundingDate: "1980-04-27",
    parentOrganization: {
      "@type": "Organization",
      name: siteConfig.affiliation,
      url: "https://www.nigerianbaptist.org",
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
    description: e.summary || `${e.title} at ${siteConfig.name}, Lagos.`,
    url: abs(`/events/${e.slug}`),
    location: {
      "@type": "Place",
      name: e.location,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ojodu",
        addressRegion: "Lagos",
        addressCountry: "NG",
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
