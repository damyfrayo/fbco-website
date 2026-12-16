import Image from "next/image";
import { siteImages } from "@/lib/site-images-server";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { GATHERINGS } from "@/lib/content";

/** Service times as photo cards (reference: thelightnationchurch.com "Worship with us"). */
export default async function Gatherings() {
  const img = await siteImages();
  return (
    <section id="gatherings" className="container-void bg-tint-cream">
      <div className="container mx-auto px-container">
        <div className="mb-16 flex flex-col items-center gap-4 text-center">
          <BlurReveal>
            <h2 className="title">
              Worship <span className="text-highlight">with us</span>
            </h2>
          </BlurReveal>
          <BlurReveal>
            <p className="max-w-xl text-lg text-muted-foreground">There is always a place for you. Come worship, pray and grow with us.</p>
          </BlurReveal>
        </div>

        {/* Phones: a swipeable row (the next card peeks in). Larger screens: a grid. */}
        <div className="-mx-container flex gap-4 overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-container pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 xl:grid-cols-5">
          {GATHERINGS.map((g) => (
            <BlurReveal key={g.id} className="w-[74%] shrink-0 sm:w-auto">
              <article className="group relative aspect-5/6 overflow-hidden rounded-3xl text-white sm:aspect-4/5">
                <Image src={img(`home.gatherings.${g.id}`)} alt="" fill sizes="(max-width: 640px) 80vw, (max-width: 1280px) 50vw, 20vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-[#0a0a28]/55" />
                <div className="absolute inset-0 flex flex-col justify-between p-7 xl:p-6">
                  <p className="font-display text-5xl leading-none xl:text-[2.1rem]">{g.day}</p>
                  <div>
                    <p className="font-display text-5xl leading-none text-gold-400 xl:text-[2.6rem]">{g.time}</p>
                    <p className="mt-3 text-sm font-bold tracking-[0.2em] uppercase">{g.title}</p>
                    <p className="mt-2 text-sm text-white/75">{g.description}</p>
                  </div>
                </div>
              </article>
            </BlurReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
