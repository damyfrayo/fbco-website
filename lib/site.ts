/**
 * Static site identity + navigation.
 * Anything the church admin should be able to change without a deploy
 * (contact details, giving, counseling) lives in the `site_settings` table
 * instead. See db/schema.ts and lib/settings.ts.
 */
export const siteConfig = {
  name: "Prayer Centre Church of God",
  shortName: "PCCG Indianapolis",
  location: "Indianapolis, Indiana, USA",
  tagline: "Worldwide",
  leaders: {
    generalOverseer: { title: "Prophet", name: "Samson Oluwamodede" },
    goWife: { title: "Lady Evangelist", name: "Olajumoke Oluwamodede" },
    headPastor: { title: "Pastor", name: "Victor Oluwamodede" },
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
  { name: "Watch online", href: "https://www.youtube.com/@PCCGTV", note: "PCCG TV on YouTube", external: true },
  { name: "PCCG Worldwide", href: "https://prayercentrechurchofgod.org", note: "Our headquarters", external: true },
] as const;
