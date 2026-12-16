"use client";

import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, PlayCircle } from "lucide-react";
import { InteractiveParticles } from "@/components/effects/interactive-particles";
import { TransitionLink } from "@/components/animations/page-transition";
import {
  HERO_CUTOUT,
  HERO_HEADLINE,
  HERO_IMAGES,
  HERO_TAGLINE,
} from "@/lib/content";

const DEFAULT_PHOTOS = [...HERO_IMAGES.colA, ...HERO_IMAGES.colB];
/** Each background column gets the photos in a different order so neighbours never match. */
function buildColumns(all: string[]) {
  const column = (offset: number) => {
    const list = all.map((_, i) => all[(i + offset * 3) % all.length]);
    return [...list, ...list];
  };
  return [0, 1].map((i) => ({
    images: column(i),
    reverse: i % 2 === 1,
    duration: 50 + i * 6,
    className: "",
  }));
}

function ImageColumn({
  images,
  reverse,
  duration,
  className,
}: {
  images: string[];
  reverse?: boolean;
  duration: number;
  className?: string;
}) {
  return (
    <div
      className={`relative h-full flex-1 overflow-hidden ${className ?? ""}`}
    >
      <motion.div
        animate={{ y: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ ease: "linear", duration, repeat: Infinity }}
        className="flex flex-col gap-3 md:gap-4"
      >
        {images.map((src, i) => (
          <div
            key={i}
            className="relative aspect-3/4 w-full overflow-hidden rounded-2xl md:rounded-3xl"
          >
            <Image
              src={src}
              alt=""
              fill
              sizes="(max-width: 768px) 34vw, (max-width: 1024px) 25vw, 20vw"
              loading={i < 2 ? "eager" : "lazy"}
              className="object-cover"
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Full-bleed hero (reference: thelightnationchurch.com, celebrationchurch.org):
 * scrolling photo wall in the background under a navy veil, a centred headline with one
 * coloured phrase, and two pill buttons. Keeps the particles and a faint portrait of the Senior Pastor.
 */
export default function Hero({
  photos = DEFAULT_PHOTOS,
  cutout = HERO_CUTOUT,
}: {
  photos?: string[];
  cutout?: string;
}) {
  const COLUMNS = buildColumns(photos.length ? photos : DEFAULT_PHOTOS);
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 800], [1, 0]);
  const scale = useTransform(scrollY, [0, 800], [1, 0.94]);
  const y = useTransform(scrollY, [0, 800], [0, -150]);
  const blur = useTransform(scrollY, [0, 800], [0, 10]);
  const filter = useMotionTemplate`blur(${blur}px)`;

  return (
    <section
      id="home"
      className="dark sticky top-0 h-svh w-full overflow-hidden bg-background text-foreground"
    >
      {/* 1. Scrolling photo columns on the right, in the background (fade out toward the text) */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-y-10 right-0 flex w-full gap-3 select-none [mask-image:linear-gradient(to_left,black_55%,transparent)] md:w-[46%] md:gap-4 lg:w-[38%] 2xl:w-[26%]"
      >
        {COLUMNS.map((c, i) => (
          <ImageColumn key={i} {...c} />
        ))}
      </div>

      {/* 2. Navy veil so the text always reads clearly */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[#0a0a28]/70"
      />

      {/* 3. The Senior Pastor, on the far left, blended into the navy */}
      <motion.div
        style={{ opacity }}
        aria-hidden
        className="pointer-events-none absolute bottom-0 -left-[3vw] hidden aspect-[1004/1100] h-[72%] select-none 2xl:block"
      >
        <Image
          src={cutout}
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 60vw, 40vw"
          className="object-contain object-bottom-left opacity-40 mix-blend-luminosity [mask-image:linear-gradient(to_bottom,black_45%,transparent),linear-gradient(to_left,transparent,black_45%)] [mask-composite:intersect]"
        />
      </motion.div>

      <InteractiveParticles />

      {/* 4. Centred content */}
      <motion.div
        style={{ opacity, scale, y, filter }}
        className="relative z-20 mx-auto flex h-full max-w-7xl flex-col items-center justify-center px-container pt-20 text-center 2xl:mx-0 2xl:max-w-none 2xl:items-start 2xl:pr-[28%] 2xl:pl-[36%] 2xl:text-left will-change-[opacity,transform,filter]"
      >
        <h1 className="font-display text-[clamp(2.5rem,6.5vw,6rem)] leading-[0.92] text-white 2xl:text-[4.3vw]">
          {HERO_HEADLINE.line1}
          <br />
          {HERO_HEADLINE.lead}{" "}
          {/* Wide screens: the highlight gets its own line, beside the pastors' portrait */}
          <br className="hidden 2xl:inline" />
          <span className="whitespace-nowrap text-highlight">{HERO_HEADLINE.highlight}</span>
        </h1>

        {/* <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg md:text-xl">{HERO_TAGLINE}</p> */}

        <div className="mt-10 md:mt-20 flex flex-wrap items-center justify-center gap-3 sm:gap-4 2xl:mt-14 2xl:justify-start">
          <a
            href="https://www.youtube.com/channel/UCmPRCkZ8MwmS4kn-u_UnKKQ"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex h-13 items-center gap-3 rounded-full bg-primary px-4 text-xs font-bold tracking-[0.2em] text-primary-foreground uppercase transition-transform hover:-translate-y-0.5 sm:h-14 sm:px-9 sm:text-sm"
          >
            <PlayCircle className="h-4 w-4" /> Watch live
          </a>
          <TransitionLink
            href="/contact"
            className="group inline-flex h-13 items-center gap-3 rounded-full border border-white/60 px-4 text-xs font-bold tracking-[0.2em] text-white uppercase transition-colors hover:bg-white hover:text-[#11103a] sm:h-14 sm:px-9 sm:text-sm"
          >
            Plan a visit{" "}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </TransitionLink>
        </div>

        {/* scroll cue */}
        <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center md:flex">
          <div className="relative h-12 w-px overflow-hidden bg-white/25">
            <motion.div
              className="absolute top-0 left-0 h-1/2 w-full bg-highlight"
              animate={{ y: ["0%", "100%", "0%"] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
