import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { TransitionLink } from "@/components/animations/page-transition";
import { GiveHandsLine } from "@/components/illustrations";

/**
 * Giving: a light cream card with a metallic-gold edge, so it reads as its own
 * moment and never blends into the navy "You belong here" section that follows.
 */
export default function GiveBand({ intro, onlineUrl, onlineLabel }: { intro: string; onlineUrl: string; onlineLabel: string }) {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="container mx-auto px-container">
        <div className="grid gap-10 rounded-[2.5rem] border border-gold-300/70 bg-tint-cream p-8 sm:p-12 lg:grid-cols-[auto_1fr_1fr] lg:items-center lg:gap-16 lg:p-16">
          <BlurReveal>
            <div className="flex h-28 w-28 items-center justify-center rounded-full border border-gold-400/60 bg-white md:h-36 md:w-36">
              <GiveHandsLine className="w-16 text-gold-600 md:w-20" strokeWidth={2} />
            </div>
          </BlurReveal>
          <div>
            <BlurReveal>
              <p className="mb-4 text-xs font-bold tracking-[0.3em] text-wine-600 uppercase">Generosity</p>
            </BlurReveal>
            <BlurReveal>
              <h2 className="font-display text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.92] text-[#11103a]">
                Give to <span className="text-gold-600">FBC Ojodu</span>
              </h2>
            </BlurReveal>
          </div>
          <div>
            <BlurReveal>
              <p className="max-w-lg text-lg leading-relaxed text-[#3d4060] md:text-xl">{intro}</p>
            </BlurReveal>
            <BlurReveal>
              <div className="mt-8 flex flex-wrap gap-3">
                <TransitionLink href="/give" className="group inline-flex h-13 items-center gap-3 rounded-full bg-[#11103a] px-8 text-xs font-bold tracking-[0.2em] text-white uppercase transition-transform hover:-translate-y-0.5 sm:text-sm">
                  Ways to give <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </TransitionLink>
                {onlineUrl && (
                  <a href={onlineUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex h-13 items-center gap-3 rounded-full border border-gold-500 px-8 text-xs font-bold tracking-[0.2em] text-[#11103a] uppercase transition-colors hover:bg-gold-500 hover:text-white sm:text-sm">
                    {onlineLabel} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
                  </a>
                )}
              </div>
            </BlurReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
