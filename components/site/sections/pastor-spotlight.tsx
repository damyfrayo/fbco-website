import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { TransitionLink } from "@/components/animations/page-transition";
import { siteImages } from "@/lib/site-images-server";
import { siteConfig } from "@/lib/site";

/** Full-length cut-out of the resident pastor on a light blue panel, with a personal invitation. */
export default async function PastorSpotlight() {
  const img = await siteImages();
  const { headPastor } = siteConfig.leaders;
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="container mx-auto px-container">
        <div className="grid items-end overflow-hidden rounded-[2.5rem] bg-tint-blue md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="relative mx-auto mt-10 h-[420px] w-full max-w-[300px] md:h-[600px] md:max-w-none">
            <Image
              src={img("about.pastorSpotlight")}
              alt={`${headPastor.title} ${headPastor.name}`}
              fill
              sizes="(max-width: 768px) 300px, 40vw"
              className="object-contain object-bottom"
            />
          </div>
          <div className="self-center p-8 sm:p-12 lg:p-16">
            <BlurReveal>
              <p className="mb-4 text-xs font-bold tracking-[0.3em] text-wine-600 dark:text-wine-300 uppercase">
                Meet our pastor
              </p>
            </BlurReveal>
            <BlurReveal>
              <h2 className="font-display text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.92]">
                {headPastor.title}{" "}
                <span className="text-highlight">{headPastor.name}</span>
              </h2>
            </BlurReveal>
            <BlurReveal>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground md:text-xl">
                Lead Pastor of PCCG Indianapolis and Executive Director of
                International Operations and Administration, overseeing
                PCCG&apos;s US branches. Need prayer, counsel or just someone to
                talk to? He would love to meet you.
              </p>
            </BlurReveal>
            <BlurReveal>
              <div className="mt-10 flex flex-wrap gap-3">
                <TransitionLink
                  href="/counseling"
                  className="group inline-flex h-13 items-center gap-3 rounded-full bg-primary px-8 text-xs font-bold tracking-[0.2em] text-primary-foreground uppercase transition-transform hover:-translate-y-0.5 sm:text-sm"
                >
                  Book counseling{" "}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </TransitionLink>
                <TransitionLink
                  href="/contact"
                  className="inline-flex h-13 items-center rounded-full border border-border px-8 text-xs font-bold tracking-[0.2em] uppercase transition-colors hover:border-foreground sm:text-sm"
                >
                  Contact us
                </TransitionLink>
              </div>
            </BlurReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
