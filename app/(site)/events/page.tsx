import { BlurReveal } from "@/components/effects/blur-reveal";
import { siteImages } from "@/lib/site-images-server";
import { PageHeader } from "@/components/site/page-header";
import { EventGridCard } from "@/components/site/event-card";
import { getUpcomingEvents } from "@/lib/events";

export const metadata = {
  title: "Events",
  description: "Upcoming services, programs and events at Prayer Centre Church of God (PCCG) in Indianapolis, Indiana.",
  alternates: { canonical: "/events" },
  openGraph: { type: "website", siteName: "Prayer Centre Church of God Indianapolis", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Prayer Centre Church of God, Indianapolis" }], title: "Events | PCCG Indianapolis", description: "Upcoming services, programs and events at Prayer Centre Church of God (PCCG) in Indianapolis, Indiana.", url: "/events" },
};
export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const img = await siteImages();
  const events = await getUpcomingEvents();
  return (
    <main>
      <PageHeader eyebrow="What's on" title="Upcoming events" image={img("events.banner")}>
        Services, programs and gatherings at PCCG Indianapolis. Everyone is welcome.
      </PageHeader>
      <section className="container-void">
        {events.length === 0 ? (
          <p className="container mx-auto px-container text-lg text-muted-foreground">
            No upcoming events right now. Check back soon, or join us at any of our weekly services.
          </p>
        ) : (
          <div className="container mx-auto grid gap-x-8 gap-y-14 px-container md:grid-cols-2 xl:grid-cols-3">
            {events.map((e) => (
              <BlurReveal key={e.slug} className="h-full">
                <EventGridCard event={e} />
              </BlurReveal>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
