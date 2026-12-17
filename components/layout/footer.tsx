import Image from "next/image";
import { NAV_LINKS, JOIN_LINK, FOOTER_EXTRA_LINKS, siteConfig } from "@/lib/site";
import { TransitionLink } from "@/components/animations/page-transition";
import { getSetting } from "@/lib/settings";
import { GATHERINGS } from "@/lib/content";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { SocialLinks } from "@/components/layout/social-links";

export default async function Footer() {
  const { leaders } = siteConfig;
  const contact = await getSetting("contact");
  return (
    <footer className="dark relative z-10 border-t border-border bg-background text-foreground">
      <div className="mx-auto grid container gap-12 px-container py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.1fr_1.2fr] lg:gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="" width={44} height={44} />
            <span className="flex flex-col font-display leading-[1.05]">
              <span className="text-base">First Baptist Church</span>
              <span className="text-base tracking-[0.18em] text-highlight">Ojodu</span>
            </span>
          </div>
          <p className="max-w-xs text-sm text-muted-foreground">
            {siteConfig.name}, {siteConfig.region}. {siteConfig.tagline}.
          </p>
          <p className="max-w-xs text-xs text-muted-foreground">
            Founded {siteConfig.founded}. A member church of the{" "}
            <a
              href="https://www.nigerianbaptist.org"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-primary"
            >
              {siteConfig.affiliation}
            </a>
            .
          </p>
          <SocialLinks contact={contact} className="pt-2" />
        </div>

        <nav aria-label="Footer" className="space-y-3 text-sm">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Explore
          </p>
          <ul className="space-y-3">
            {[...NAV_LINKS, ...FOOTER_EXTRA_LINKS, JOIN_LINK].map((l) => (
              <li key={l.href}>
                <TransitionLink
                  href={l.href}
                  className="transition-colors hover:text-primary"
                >
                  {l.name}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Leadership
          </p>
          <p>
            <span className="text-muted-foreground">Lead Pastor</span>
            <br />
            {leaders.leadPastor.title} {leaders.leadPastor.name}
          </p>
          <p>
            <span className="text-muted-foreground">Pastor</span>
            <br />
            {leaders.pastorWife.title} {leaders.pastorWife.name}
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Service times
          </p>
          <ul className="space-y-4">
            {GATHERINGS.map((g) => (
              <li key={g.id} className="flex gap-2.5">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
                  aria-hidden
                />
                <span>
                  <span className="block font-medium">{g.title}</span>
                  <span className="text-muted-foreground">
                    {g.day}, {g.time}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Visit &amp; contact
          </p>
          <div className="flex gap-2.5">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
              aria-hidden
            />
            {contact.mapUrl ? (
              <a
                href={contact.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-pre-line hover:text-primary"
              >
                {contact.address || siteConfig.location}
              </a>
            ) : (
              <p className="whitespace-pre-line">
                {contact.address || siteConfig.location}
              </p>
            )}
          </div>
          {contact.phone && (
            <a
              href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
              className="flex gap-2.5 hover:text-primary"
            >
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
                aria-hidden
              />{" "}
              {contact.phone}
            </a>
          )}
          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="flex gap-2.5 break-all hover:text-primary"
            >
              <Mail
                className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
                aria-hidden
              />{" "}
              {contact.email}
            </a>
          )}
          {!contact.phone && !contact.email && (
            <TransitionLink
              href="/contact"
              className="flex gap-2.5 hover:text-primary"
            >
              <Mail
                className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
                aria-hidden
              />{" "}
              Contact page
            </TransitionLink>
          )}
        </div>
      </div>

      <div className="border-t border-border/50 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {siteConfig.name}, {siteConfig.region}.
        All rights reserved.
      </div>
    </footer>
  );
}
