/**
 * Static site identity + navigation.
 * Anything the church admin should be able to change without a deploy
 * (contact details, giving, counseling) lives in the `site_settings` table
 * instead. See db/schema.ts and lib/settings.ts.
 */
export const siteConfig = {
  name: "First Baptist Church, Ojodu",
  shortName: "FBC Ojodu",
  location: "Ojodu, Lagos, Nigeria",
  /** Used after the church name, which already includes "Ojodu". */
  region: "Lagos, Nigeria",
  /** The church's nickname, used as a short tagline. */
  tagline: "The Loving People",
  founded: "27 April 1980",
  /** Affiliation shown in the footer. */
  affiliation: "Nigerian Baptist Convention",
  leaders: {
    seniorPastor: { title: "Rev'd Dr.", name: "Godwin Samson Ayandare" },
    pastorWife: { title: "Pastor (Mrs)", name: "Ruth Ayandare" },
  },
} as const;

export const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Events", href: "/events" },
  { name: "Counseling", href: "/counseling" },
  { name: "Give", href: "/give" },
  { name: "Contact", href: "/contact" },
] as const;

export const JOIN_LINK = { name: "Join us", href: "/join" } as const;

/** "Quick links" menu in the navbar: the things visitors look for most. */
export const QUICK_NAV = [
  { name: "Service times", href: "/#gatherings", note: "When we gather" },
  { name: "Plan a visit", href: "/contact", note: "Address and directions" },
  { name: "Upcoming events", href: "/events", note: "What's on" },
  { name: "Book counseling", href: "/counseling", note: "Talk to a pastor" },
  { name: "Give online", href: "/give", note: "Support the ministry" },
  { name: "Register as a member", href: "/join", note: "Stay connected" },
  { name: "Watch online", href: "https://www.youtube.com/channel/UCmPRCkZ8MwmS4kn-u_UnKKQ", note: "FBC Ojodu on YouTube", external: true },
  { name: "Nigerian Baptist Convention", href: "https://www.nigerianbaptist.org", note: "Our convention", external: true },
] as const;
