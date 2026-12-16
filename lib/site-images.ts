/**
 * Every photo on the public site that the admin can change, grouped by page
 * and section. The admin "Site photos" page is built from this list, and each
 * section asks for its photo by key. A key that has no saved replacement shows
 * its default from /public.
 */
import {
  GALLERY,
  GATHERINGS,
  GENERAL_OVERSEER_CUTOUT,
  HERO_IMAGES,
  LEADER_IMAGES,
  MINISTRIES,
  PASTOR_IMAGES,
  QUICK_LINKS,
} from "@/lib/content";

/** How the photo is shown, so the admin knows what kind of picture fits. */
export type ImageShape = "banner" | "landscape" | "portrait" | "square" | "cutout";

export type ImageSlot = {
  key: string;
  page: string;
  section: string;
  label: string;
  default: string;
  shape: ImageShape;
};

const CH = (n: string) => `/images/church/${n}.webp`;

export const SHAPE_HINT: Record<ImageShape, string> = {
  banner: "Wide photo across the top of the page. Faces near the middle work best.",
  landscape: "Landscape photo.",
  portrait: "Portrait (tall) photo.",
  square: "Square or nearly square photo.",
  cutout: "A person on a transparent background (PNG or WebP cut-out).",
};

export const IMAGE_SLOTS: ImageSlot[] = [
  // Home
  ...HERO_IMAGES.colA.map((src, i) => ({
    key: `home.hero.left.${i + 1}`, page: "Home", section: "Opening banner: scrolling photos (left column)",
    label: `Photo ${i + 1}`, default: src, shape: "portrait" as const,
  })),
  ...HERO_IMAGES.colB.map((src, i) => ({
    key: `home.hero.right.${i + 1}`, page: "Home", section: "Opening banner: scrolling photos (right column)",
    label: `Photo ${i + 1}`, default: src, shape: "portrait" as const,
  })),
  { key: "home.hero.cutout", page: "Home", section: "Opening banner: faded portrait on the left", label: "General Overseer", default: GENERAL_OVERSEER_CUTOUT, shape: "cutout" },
  ...QUICK_LINKS.map((q) => ({
    key: `home.welcome.${q.href.slice(1)}`, page: "Home", section: "You belong here (cards)",
    label: q.title, default: q.image, shape: "portrait" as const,
  })),
  ...GATHERINGS.map((g) => ({
    key: `home.gatherings.${g.id}`, page: "Home", section: "Worship with us (service cards)",
    label: g.title, default: g.image, shape: "portrait" as const,
  })),
  ...MINISTRIES.map((m, i) => ({
    key: `home.ministries.${i + 1}`, page: "Home", section: "Ministries",
    label: m.title, default: m.image, shape: "landscape" as const,
  })),
  { key: "home.pastorLetter", page: "Home", section: "Note from our pastor", label: "Pastor Victor (cut-out)", default: PASTOR_IMAGES.fullCutout, shape: "cutout" },
  { key: "leaders.generalOverseer", page: "Home", section: "Our leadership", label: "Prophet Samson Oluwamodede", default: LEADER_IMAGES.generalOverseer, shape: "portrait" },
  { key: "leaders.headPastor", page: "Home", section: "Our leadership", label: "Pastor Victor Oluwamodede", default: LEADER_IMAGES.headPastor, shape: "portrait" },
  ...GALLERY.images.map((src, i) => ({
    key: `home.gallery.${i + 1}`, page: "Home", section: "Life at PCCG (gallery)",
    label: `Photo ${i + 1}`, default: src, shape: "landscape" as const,
  })),
  { key: "home.cta", page: "Home", section: "Plan your visit", label: "Pastor Victor (cut-out)", default: PASTOR_IMAGES.welcomeCutout, shape: "cutout" },

  // About
  { key: "about.banner", page: "About", section: "Page banner", label: "Banner", default: CH("sunday-service"), shape: "banner" },
  { key: "about.story", page: "About", section: "Our story", label: "Large photo", default: CH("worship-wide"), shape: "landscape" },
  { key: "about.storyPortrait", page: "About", section: "Our story", label: "Photo beside the second paragraph", default: CH("go-and-pastor-victor"), shape: "portrait" },
  { key: "leaders.generalOverseerAbout", page: "About", section: "Our leadership", label: "Prophet Samson Oluwamodede", default: LEADER_IMAGES.generalOverseerAlt, shape: "portrait" },
  { key: "about.pastorSpotlight", page: "About", section: "Pastor spotlight", label: "Pastor Victor (cut-out)", default: PASTOR_IMAGES.fullCutout, shape: "cutout" },

  // Other pages
  { key: "events.banner", page: "Events", section: "Page banner", label: "Banner", default: CH("celebration"), shape: "banner" },
  { key: "counseling.banner", page: "Counseling", section: "Page banner", label: "Banner", default: CH("prayer"), shape: "banner" },
  { key: "counseling.pastor", page: "Counseling", section: "Pastor photo", label: "Pastor photo", default: PASTOR_IMAGES.smile, shape: "portrait" },
  { key: "give.banner", page: "Give", section: "Page banner", label: "Banner", default: CH("offering"), shape: "banner" },
  { key: "contact.banner", page: "Contact", section: "Page banner", label: "Banner", default: CH("mens-fellowship"), shape: "banner" },
  { key: "contact.photo", page: "Contact", section: "Photo beside the details", label: "Photo", default: CH("general-overseer-ministering"), shape: "landscape" },
  { key: "join.banner", page: "Join", section: "Page banner", label: "Banner", default: CH("family-celebration"), shape: "banner" },
  { key: "join.photo", page: "Join", section: "Photo beside the form", label: "Photo", default: CH("womens-fellowship"), shape: "portrait" },
];

export const SLOT_BY_KEY = new Map(IMAGE_SLOTS.map((s) => [s.key, s]));

export type ImageOverrides = Record<string, string>;

/** The photo to show for a key: the saved replacement, or the default. */
export function pickImage(overrides: ImageOverrides, key: string): string {
  return overrides[key] || SLOT_BY_KEY.get(key)?.default || "";
}

/** A saved photo must be one of ours: a file in /public or an uploaded image. */
export function isAllowedImageUrl(url: string) {
  return /^\/(images\/[a-z0-9/_-]+\.(webp|jpe?g|png)|api\/uploads\/[0-9a-f-]{36})$/i.test(url);
}
