"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { HangingBadge } from "@/components/widgets/hanging-badge";
import { TransitionLink } from "@/components/animations/page-transition";
import { QUICK_LINKS, WELCOME } from "@/lib/content";

export default function Welcome({ images = {} }: { images?: Record<string, string> }) {
  return (
    <section className="container-void relative w-full overflow-hidden bg-background text-foreground">
      <div className="container mx-auto px-container">
        <div className="flex flex-col gap-12 xl:flex-row xl:gap-32">
          <div className="xl:w-1/4">
            <div className="sticky top-32 flex flex-col gap-4">
              <BlurReveal>
                <h2 className="title relative z-10">Welcome</h2>
              </BlurReveal>
              <BlurReveal>
                <div className="mt-8 hidden xl:block">
                  <HangingBadge />
                </div>
              </BlurReveal>
            </div>
          </div>

          <div className="flex flex-col gap-12 xl:w-3/4">
            <BlurReveal>
              <h3 className="text-3xl leading-[1.15] font-light md:text-5xl lg:text-[3.5rem]">
                A house of{" "}
                <strong className="font-bold text-highlight">prayer</strong> for
                all people. Rooted in the{" "}
                <strong className="font-bold">Word</strong>, alive in the{" "}
                <strong className="font-bold">Spirit</strong>, and open to every
                family in Indianapolis.
              </h3>
            </BlurReveal>
            <BlurReveal>
              <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                {WELCOME.description}
              </p>
            </BlurReveal>
            <BlurReveal>
              <TransitionLink
                href="/about"
                className="group inline-flex items-center gap-2 py-2 text-xl font-semibold md:text-2xl"
              >
                <span className="border-b-2 border-foreground/30 pb-1 transition-colors group-hover:border-foreground">
                  Our story
                </span>
                <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" />
              </TransitionLink>
            </BlurReveal>
          </div>
        </div>

        {/* Photo quick links (reference: joincci.org "Welcome home").
            Phones: a swipeable row (the next card peeks in); vertical page scrolling is untouched.
            Tablets and up: a 3-column grid. */}
        <div className="-mx-container mt-20 md:mt-80 flex gap-4 overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-container pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
          {QUICK_LINKS.map((q) => (
            <BlurReveal
              key={q.href}
              className="w-[72%] shrink-0 sm:w-[55%] md:w-auto"
            >
              <TransitionLink
                href={q.href}
                className="group relative block aspect-5/6 overflow-hidden rounded-3xl md:aspect-4/5"
              >
                <Image
                  src={images[q.href] || q.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 80vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-[#0a0a28]/35 transition-colors duration-500 group-hover:bg-[#0a0a28]/50" />
                <div className="absolute inset-0 flex flex-col justify-between p-7 text-white">
                  <div>
                    <p className="text-xs font-bold tracking-[0.25em] text-white/80 uppercase">
                      {q.eyebrow}
                    </p>
                    <h3 className="mt-2 font-display text-4xl">{q.title}</h3>
                  </div>
                  <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.25em] uppercase">
                    Learn more{" "}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </TransitionLink>
            </BlurReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
