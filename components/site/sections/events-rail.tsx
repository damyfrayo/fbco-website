"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useMediaQuery, BREAKPOINTS } from "@/hooks/use-media-query";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { TransitionLink } from "@/components/animations/page-transition";
import { formatEventDate } from "@/lib/time";
import type { PublicEvent } from "@/lib/events";

/** Horizontal-scroll event cards (the template's "projects" section). */
export default function EventsRail({ events }: { events: PublicEvent[] }) {
  const isDesktop = useMediaQuery(BREAKPOINTS.xl);
  const targetRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [m, setM] = useState({ range: 0, height: "auto" });

  useEffect(() => {
    if (!isDesktop) {
      const f = requestAnimationFrame(() => setM({ range: 0, height: "auto" }));
      return () => cancelAnimationFrame(f);
    }
    const measure = () => {
      if (!trackRef.current) return;
      const range = Math.max(trackRef.current.scrollWidth - window.innerWidth, 0);
      setM({ range, height: `${range + window.innerHeight}px` });
    };
    measure();
    const ro = new ResizeObserver(() => requestAnimationFrame(measure));
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [isDesktop, events.length]);

  const { scrollYProgress } = useScroll({ target: targetRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -m.range]);
  const smoothX = useSpring(x, { stiffness: 400, damping: 60, restDelta: 0.5 });

  const intro = (
    <div className="flex flex-col gap-4">
      <BlurReveal><h2 className="title">Upcoming <span className="text-highlight">events</span></h2></BlurReveal>
      <BlurReveal>
        <p className="mt-4 text-lg font-light text-muted-foreground xl:text-5xl xl:leading-tight xl:text-foreground">
          Programs, services and gatherings coming up at PCCG Indianapolis.
        </p>
      </BlurReveal>
      <BlurReveal>
        <TransitionLink href="/events" className="mt-6 inline-flex items-center gap-3 font-mono text-sm tracking-widest text-foreground/60 uppercase hover:text-primary">
          <span className="h-px w-16 bg-border" /> See all events
        </TransitionLink>
      </BlurReveal>
    </div>
  );

  return (
    <section ref={targetRef} className="relative border-t border-border/50 py-16 md:py-24 lg:py-32 xl:py-0" style={{ height: m.height }}>
      <div className={isDesktop ? "sticky top-0 flex h-screen w-full items-center overflow-hidden" : "relative flex w-full flex-col"}>
        {!isDesktop ? (
          <>
            <div className="mb-10 px-container">{intro}</div>
            <div className="flex w-full flex-col gap-container px-container">
              {events.map((e) => <EventCard key={e.slug} event={e} />)}
            </div>
          </>
        ) : (
          <motion.div ref={trackRef} style={{ x: smoothX }} className="flex w-max items-center px-container">
            <div className="flex w-[40vw] shrink-0 flex-col justify-center pr-12">{intro}</div>
            {events.map((e) => <EventCard key={e.slug} event={e} />)}
            <div className="flex h-[70vh] w-[40vw] shrink-0 items-center justify-center">
              <TransitionLink href="/events" className="font-display text-[8vw] text-border transition-colors hover:text-primary">
                All events
              </TransitionLink>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

const EventCard = React.memo(function EventCard({ event }: { event: PublicEvent }) {
  const d = formatEventDate(event.startsAt);
  return (
    <BlurReveal>
      <TransitionLink href={`/events/${event.slug}`} className="group relative block aspect-4/3 w-full shrink-0 xl:mx-6 xl:w-[42vw]">
        <div className="dark relative h-full w-full overflow-hidden rounded-3xl bg-muted text-foreground">
          <Image
            src={event.image}
            alt=""
            fill
            sizes="(max-width: 1280px) 100vw, 42vw"
            className="object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-[#0a0a28]/45" />
          <div className="absolute inset-0 z-10 flex flex-col justify-between p-6 xl:p-12">
            <div className="flex items-start justify-between">
              <span className="rounded-full border border-border/60 bg-background/60 px-3 py-1 font-mono text-xs tracking-widest text-muted-foreground uppercase backdrop-blur">
                {event.category}
              </span>
              <span className="flex flex-col items-center rounded-2xl bg-primary px-4 py-2 text-primary-foreground">
                <span className="text-2xl leading-none font-black">{d.day}</span>
                <span className="text-[10px] font-bold tracking-widest uppercase">{d.month}</span>
              </span>
            </div>
            <div>
              <p className="mb-2 text-sm text-muted-foreground">{d.time} · {event.location}</p>
              <h3 className="flex items-end gap-3 font-display text-3xl text-foreground md:text-4xl xl:text-5xl">
                {event.title}
                <ArrowUpRight className="h-8 w-8 shrink-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </h3>
            </div>
          </div>
        </div>
      </TransitionLink>
    </BlurReveal>
  );
});
