import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { TransitionLink } from "@/components/animations/page-transition";
import { GATHERINGS, US_FLAG } from "@/lib/content";
import { siteImages } from "@/lib/site-images-server";
import { siteConfig } from "@/lib/site";

/** Closing call to action: navy, a faint US flag in the backdrop, and the resident pastor welcoming you in. */
export default async function Cta() {
  const img = await siteImages();
  const sunday = GATHERINGS[0];
  const { headPastor } = siteConfig.leaders;
  return (
    <section className="dark relative overflow-hidden border-b border-border bg-background text-foreground">
      <Image
        src={US_FLAG}
        alt=""
        fill
        sizes="100vw"
        aria-hidden
        className="pointer-events-none object-cover opacity-[0.09] grayscale"
      />
      <div className="relative z-10 container mx-auto grid items-end gap-10 px-container pt-24 md:pt-32 lg:grid-cols-[1fr_auto]">
        <div className="pb-24 md:pb-32">
          <BlurReveal>
            <h2 className="max-w-4xl font-display text-[clamp(3.5rem,9vw,8.5rem)] leading-[0.92]">
              You belong <span className="text-highlight">here</span>
            </h2>
          </BlurReveal>
          <BlurReveal>
            <p className="mt-8 max-w-xl text-lg text-muted-foreground md:text-xl">
              Join us this {sunday.day} at {sunday.time} in{" "}
              {siteConfig.location.split(",")[0]}, or register so we can keep
              you updated on programs and events.
            </p>
          </BlurReveal>
          <BlurReveal>
            <div className="mt-12 flex flex-wrap gap-4">
              <TransitionLink
                href="/join"
                className="group inline-flex h-14 items-center gap-3 rounded-full bg-primary px-4 text-xs font-bold tracking-[0.2em] text-primary-foreground uppercase transition-transform hover:-translate-y-0.5 md:text-sm md:px-8"
              >
                Register as a member{" "}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </TransitionLink>
              <TransitionLink
                href="/contact"
                className="inline-flex h-14 items-center rounded-full bg-white px-4 text-xs font-bold tracking-[0.2em] text-[#11103a] uppercase transition-opacity hover:opacity-90 md:text-sm md:px-8"
              >
                Get directions
              </TransitionLink>
            </div>
          </BlurReveal>
        </div>
        <div className="relative hidden h-[min(62vh,540px)] w-[min(34vw,440px)] lg:block">
          <Image
            src={img("home.cta")}
            alt={`${headPastor.title} ${headPastor.name}`}
            fill
            sizes="500px"
            className="object-contain object-bottom"
          />
        </div>
      </div>
    </section>
  );
}
