import Image from "next/image";
import { siteImages } from "@/lib/site-images-server";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { SocialLinks } from "@/components/layout/social-links";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { PageHeader } from "@/components/site/page-header";
import Cta from "@/components/site/sections/cta";
import { GATHERINGS } from "@/lib/content";
import { getSetting } from "@/lib/settings";
import { siteConfig } from "@/lib/site";

export const metadata = {
  title: "Contact",
  description:
    "Visit or contact Prayer Centre Church of God in Indianapolis, Indiana: address, service times, phone and email.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    siteName: "Prayer Centre Church of God Indianapolis",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Prayer Centre Church of God, Indianapolis",
      },
    ],
    title: "Contact | PCCG Indianapolis",
    description:
      "Visit or contact Prayer Centre Church of God in Indianapolis, Indiana: address, service times, phone and email.",
    url: "/contact",
  },
};
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const img = await siteImages();
  const contact = await getSetting("contact");
  return (
    <main>
      <PageHeader
        eyebrow="Get in touch"
        title="Visit us"
        image={img("contact.banner")}
        imagePosition="50% 40%"
      >
        We&apos;d love to welcome you in person. Here&apos;s where and when we
        meet.
      </PageHeader>

      <section className="container-void">
        <div className="container mx-auto mb-10 px-container">
          <div className="relative aspect-video overflow-hidden rounded-3xl md:aspect-21/9">
            <Image
              src={img("contact.photo")}
              alt="Worship at PCCG Indianapolis"
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </div>
        <div className="container mx-auto grid gap-6 px-container lg:grid-cols-3">
          <BlurReveal className="h-full">
            <div className="flex h-full flex-col gap-5 rounded-3xl bg-tint-cream p-8 md:p-10">
              <MapPin className="h-8 w-8 text-highlight" />
              <h2 className="font-display text-3xl">Location</h2>
              <p className="text-lg whitespace-pre-line">
                {contact.address || siteConfig.location}
              </p>
              {!contact.address && (
                <p className="text-sm text-muted-foreground">
                  Street address coming soon.
                </p>
              )}
              {contact.mapUrl && (
                <a
                  href={contact.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto text-sm font-bold tracking-[0.2em] text-highlight uppercase hover:underline"
                >
                  Get directions
                </a>
              )}
            </div>
          </BlurReveal>
          <BlurReveal className="h-full">
            <div className="flex h-full flex-col gap-5 rounded-3xl bg-tint-cream p-8 md:p-10">
              <Clock className="h-8 w-8 text-highlight" />
              <h2 className="font-display text-3xl">Service times</h2>
              <ul className="space-y-3">
                {GATHERINGS.map((g) => (
                  <li
                    key={g.id}
                    className="flex justify-between gap-4 border-b border-border/60 pb-3"
                  >
                    <span>
                      {g.title}
                      <span className="block text-sm text-muted-foreground">
                        {g.day}
                      </span>
                    </span>
                    <span className="font-display text-xl">{g.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </BlurReveal>
          <BlurReveal className="h-full">
            <div className="flex h-full flex-col gap-5 rounded-3xl bg-tint-cream p-8 md:p-10">
              <Mail className="h-8 w-8 text-highlight" />
              <h2 className="font-display text-3xl">Reach us</h2>
              {contact.phone || contact.email ? (
                <ul className="space-y-3 text-lg">
                  {contact.phone && (
                    <li>
                      <a
                        href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                        className="inline-flex items-center gap-3 hover:text-highlight"
                      >
                        <Phone className="h-5 w-5 text-highlight" />{" "}
                        {contact.phone}
                      </a>
                    </li>
                  )}
                  {contact.email && (
                    <li>
                      <a
                        href={`mailto:${contact.email}`}
                        className="break-all hover:text-highlight"
                      >
                        {contact.email}
                      </a>
                    </li>
                  )}
                </ul>
              ) : (
                <p className="text-lg text-muted-foreground">
                  Phone and email coming soon.
                </p>
              )}
              <div className="mt-auto pt-2">
                <p className="mb-3 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
                  Follow us
                </p>
                <SocialLinks contact={contact} />
              </div>
            </div>
          </BlurReveal>
        </div>
      </section>

      <Cta />
    </main>
  );
}
