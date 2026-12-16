import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, MapPin } from "lucide-react";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { TransitionLink } from "@/components/animations/page-transition";
import { getPublishedEvent } from "@/lib/events";
import { formatEventDate } from "@/lib/time";
import { eventJsonLd, jsonLdString } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublishedEvent(slug);
  if (!event) return { title: "Event not found", robots: { index: false } };
  const d = formatEventDate(event.startsAt);
  const description = (event.summary || `${event.title} at Prayer Centre Church of God, Indianapolis.`).slice(0, 155);
  return {
    title: event.title,
    description: `${d.full}, ${d.time}. ${description}`.slice(0, 160),
    alternates: { canonical: `/events/${slug}` },
    openGraph: {
      type: "website",
      siteName: "Prayer Centre Church of God Indianapolis",
      title: `${event.title} | PCCG Indianapolis`,
      description,
      url: `/events/${slug}`,
      images: [{ url: event.image, alt: event.title }],
    },
    twitter: { card: "summary_large_image", title: event.title, description, images: [event.image] },
  };
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const event = await getPublishedEvent(slug);
  if (!event) notFound();
  const d = formatEventDate(event.startsAt);

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(eventJsonLd(event)) }} />
      <section className="dark relative flex min-h-[80svh] items-end overflow-hidden px-container pt-40 pb-16 text-foreground">
        <Image src={event.image} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-[#0a0a28]/60" />
        <div className="relative mx-auto w-full max-w-7xl">
          <BlurReveal>
            <TransitionLink href="/events" className="mb-8 inline-flex items-center gap-2 text-sm tracking-widest text-muted-foreground uppercase hover:text-primary">
              <ArrowLeft className="h-4 w-4" /> All events
            </TransitionLink>
          </BlurReveal>
          <BlurReveal><p className="title-counter mb-4 text-primary!">{event.category}</p></BlurReveal>
          <BlurReveal>
            <h1 className="font-display text-[clamp(2.5rem,7vw,7rem)] leading-[0.9]">{event.title}</h1>
          </BlurReveal>
        </div>
      </section>

      <section className="container-void border-t border-border/50">
        <div className="container mx-auto grid gap-12 px-container lg:grid-cols-[1fr_380px]">
          <BlurReveal>
            <p className="text-2xl leading-relaxed font-light whitespace-pre-line md:text-3xl">{event.summary}</p>
          </BlurReveal>
          <BlurReveal>
            <ul className="space-y-6 border border-border/50 p-8">
              <li className="flex gap-4"><CalendarDays className="h-5 w-5 text-primary" />{d.full}</li>
              <li className="flex gap-4"><Clock className="h-5 w-5 text-primary" />{d.time}</li>
              <li className="flex gap-4"><MapPin className="h-5 w-5 text-primary" />{event.location}</li>
              <li>
                <TransitionLink href="/join" className="mt-2 flex h-12 items-center justify-center rounded-full bg-primary text-xs font-bold tracking-[0.15em] text-primary-foreground uppercase">
                  Register to get updates
                </TransitionLink>
              </li>
            </ul>
          </BlurReveal>
        </div>
      </section>
    </main>
  );
}
