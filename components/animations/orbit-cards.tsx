"use client";

/**
 * Orbiting image cards: cards travel along a large arc as you scroll, and the
 * last card to arrive grows to fill the screen.
 * Ported from github.com/Animmaster/ORBITS-CARDS (Codegrid) - original in
 * _reference/orbits-cards. Uses a sticky stage instead of a GSAP pin so React
 * keeps full ownership of the DOM.
 */
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const ANGLE_START = 1.5;
const ANGLE_END = -1.5;
const SPACING = 0.45;
const EXPAND_AT = 0.25;
const EXPAND_RANGE = 1.5;
const EXPAND_INSET = 64;

export function OrbitCards({
  images,
  title,
  copy,
  finale,
  scrollScreens = 6,
  className,
}: {
  images: { src: string; alt: string }[];
  title: string;
  copy?: string;
  /** Text shown over the final full-screen card. */
  finale?: string;
  /** Scroll length of the effect, in viewport heights. */
  scrollScreens?: number;
  className?: string;
}) {
  const outerRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || !outerRef.current) return;
    const copyEl = copyRef.current;
    const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
    const imgs = imgRefs.current.filter(Boolean) as HTMLDivElement[];

    let cardSize = 0, radius = 0, expandedW = 0, expandedH = 0, originX = 0, originY = 0;
    const originRot = (EXPAND_AT * 180) / Math.PI;
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      cardSize = w < 1000 ? 320 : 500;
      radius = w < 1000 ? 800 : 1250;
      expandedW = w - EXPAND_INSET;
      expandedH = h - EXPAND_INSET;
      originX = radius * Math.sin(EXPAND_AT);
      originY = radius * (1 - Math.cos(EXPAND_AT));
    };

    let copyHidden = false;
    let lastProgress = 0;

    const update = (progress: number) => {
      lastProgress = progress;
      const base = gsap.utils.interpolate(ANGLE_START, ANGLE_END, progress);

      if (progress > 0.5 !== copyHidden) {
        copyHidden = progress > 0.5;
        gsap.to(copyEl, { opacity: copyHidden ? 0 : 1, duration: 0.3, overwrite: true });
      }

      cards.forEach((card, i) => {
        const angle = base - i * SPACING;

        if (i === 0 && angle < EXPAND_AT) {
          const t = gsap.utils.clamp(0, 1, (EXPAND_AT - angle) / EXPAND_RANGE);
          gsap.set(card, {
            xPercent: -50,
            yPercent: -50,
            x: gsap.utils.interpolate(originX, 0, t),
            y: gsap.utils.interpolate(originY, 0, t),
            rotation: gsap.utils.interpolate(originRot, 0, t),
            width: gsap.utils.interpolate(cardSize, expandedW, t),
            height: gsap.utils.interpolate(cardSize, expandedH, t),
            borderRadius: gsap.utils.interpolate(10, 20, t),
          });
          gsap.set(imgs[i], { scale: gsap.utils.interpolate(1.15, 1, t) });
          if (finaleRef.current) gsap.set(finaleRef.current, { opacity: gsap.utils.clamp(0, 1, (t - 0.75) / 0.25) });
          return;
        }

        if (i === 0 && finaleRef.current) gsap.set(finaleRef.current, { opacity: 0 });
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          x: radius * Math.sin(angle),
          y: radius * (1 - Math.cos(angle)),
          rotation: (angle * 180) / Math.PI,
          width: cardSize,
          height: cardSize,
          borderRadius: 10,
        });
        gsap.set(imgs[i], { scale: 1.15 });
      });
    };

    measure();
    const trigger = ScrollTrigger.create({
      trigger: outerRef.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => update(self.progress),
      onRefresh: (self) => {
        measure();
        update(self.progress);
      },
    });
    update(trigger.progress);

    const onResize = () => {
      measure();
      update(lastProgress);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      trigger.kill();
      gsap.killTweensOf(copyEl);
    };
  }, [reducedMotion, images.length]);

  // Reduced motion: a calm static grid.
  if (reducedMotion) {
    return (
      <section className={cn("container-void px-container", className)}>
        <div className="mx-auto max-w-7xl">
          <h2 className="title">{title}</h2>
          {copy && <p className="mt-4 max-w-md text-muted-foreground">{copy}</p>}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img) => (
              <div key={img.src} className="relative aspect-square overflow-hidden rounded-xl">
                <Image src={img.src} alt={img.alt} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={outerRef}
      className={cn("relative", className)}
      style={{ height: `${(scrollScreens + 1) * 100}svh` }}
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden bg-[#efe9dc]">
        <div
          ref={copyRef}
          className="absolute top-1/2 left-6 z-100 flex max-w-[420px] -translate-y-1/2 flex-col gap-4 text-white mix-blend-difference md:left-16"
        >
          <h2 className="font-serif text-[clamp(2.5rem,4vw,4.5rem)] leading-none">{title}</h2>
          {copy && <p className="text-lg leading-relaxed">{copy}</p>}
        </div>

        {images.map((img, i) => (
          <div
            key={img.src}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className="absolute top-1/2 left-1/2 h-[320px] w-[320px] overflow-hidden rounded-[10px] shadow-2xl will-change-transform lg:h-[500px] lg:w-[500px]"
            style={{ zIndex: images.length - i }}
          >
            <div
              ref={(el) => {
                imgRefs.current[i] = el;
              }}
              className="absolute inset-0 scale-[1.15] will-change-transform"
            >
              <Image src={img.src} alt={img.alt} fill sizes={i === 0 ? "100vw" : "500px"} className="object-cover" />
            </div>
            {i === 0 && finale && (
              <div
                ref={finaleRef}
                className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0"
              >
                <p className="px-6 text-center font-serif text-[clamp(2.5rem,7vw,7rem)] leading-none text-white">
                  {finale}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
