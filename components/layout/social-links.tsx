import type { Settings } from "@/lib/settings";

/* Brand marks drawn inline (lucide no longer ships brand icons). */
const ICONS = {
  facebook: (
    <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4Z" />
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.4" cy="6.6" r="1.2" />
    </>
  ),
  youtube: (
    <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
  ),
} as const;

export function socialLinks(contact: Settings["contact"]) {
  return [
    { key: "facebook" as const, label: "Facebook", href: contact.facebookUrl },
    { key: "instagram" as const, label: "Instagram", href: contact.instagramUrl },
    { key: "youtube" as const, label: "YouTube", href: contact.youtubeUrl },
  ].filter((s) => s.href);
}

export function SocialLinks({ contact, className = "" }: { contact: Settings["contact"]; className?: string }) {
  const links = socialLinks(contact);
  if (!links.length) return null;
  return (
    <ul className={`flex items-center gap-3 ${className}`}>
      {links.map((s) => (
        <li key={s.key}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`FBC Ojodu on ${s.label}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-gold-400 hover:bg-gold-500 hover:text-[#11103a]"
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>
              {ICONS[s.key]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
