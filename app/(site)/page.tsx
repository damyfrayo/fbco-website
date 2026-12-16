import ScrollProgress from "@/components/layout/scroll-progress";
import ManifestoFlow from "@/components/effects/manifesto-flow";
import { OrbitCards } from "@/components/animations/orbit-cards";
import Hero from "@/components/site/sections/hero";
import Welcome from "@/components/site/sections/welcome";
import Leadership from "@/components/site/sections/leadership";
import PastorLetter from "@/components/site/sections/pastor-letter";
import Gatherings from "@/components/site/sections/gatherings";
import Ministries from "@/components/site/sections/ministries";
import EventsRail from "@/components/site/sections/events-rail";
import GiveBand from "@/components/site/sections/give-band";
import Cta from "@/components/site/sections/cta";
import { GALLERY, MANIFESTO } from "@/lib/content";
import { getUpcomingEvents } from "@/lib/events";
import { getSetting } from "@/lib/settings";
import { siteImages } from "@/lib/site-images-server";
import { churchJsonLd, jsonLdString } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [events, giving, contact] = await Promise.all([getUpcomingEvents(8), getSetting("giving"), getSetting("contact")]);
  const img = await siteImages();
  const heroPhotos = [1, 2, 3, 4, 5, 6].flatMap((n) => [img(`home.hero.left.${n}`)]).concat([1, 2, 3, 4, 5, 6].map((n) => img(`home.hero.right.${n}`)));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(churchJsonLd(contact)) }} />
      <ScrollProgress />
      <main className="relative bg-background">
        <Hero photos={heroPhotos} cutout={img("home.hero.cutout")} />
        <div className="relative z-10 bg-background">
          <ManifestoFlow items={MANIFESTO} />
          <section id="welcome"><Welcome images={{ "/about": img("home.welcome.about"), "/join": img("home.welcome.join"), "/events": img("home.welcome.events") }} /></section>
          <Leadership />
          <PastorLetter />
          <Gatherings />
          <Ministries />
          {events.length > 0 && <EventsRail events={events} />}
          <section id="gallery">
            <OrbitCards
              title={GALLERY.heading}
              copy={GALLERY.copy}
              finale="Come as you are"
              scrollScreens={3}
              images={GALLERY.images.map((_, i) => ({ src: img(`home.gallery.${i + 1}`), alt: `Church life photo ${i + 1}` }))}
            />
          </section>
          <ManifestoFlow items={["Give", "Sow a seed", "Support the work", "Bless a life"]} reverse />
          <GiveBand intro={giving.intro} onlineUrl={giving.onlineUrl} onlineLabel={giving.onlineLabel} />
          <Cta />
        </div>
      </main>
    </>
  );
}
