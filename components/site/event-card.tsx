import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { TransitionLink } from "@/components/animations/page-transition";
import { formatEventDate } from "@/lib/time";
import type { PublicEvent } from "@/lib/events";

export function EventGridCard({ event }: { event: PublicEvent }) {
  const d = formatEventDate(event.startsAt);
  return (
    <TransitionLink href={`/events/${event.slug}`} className="group flex flex-col">
      <div className="relative aspect-16/10 overflow-hidden rounded-3xl">
        <Image src={event.image} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-1000 group-hover:scale-105" />
        <span className="absolute top-4 right-4 flex flex-col items-center rounded-2xl bg-primary px-4 py-2 text-primary-foreground">
          <span className="text-2xl leading-none font-black">{d.day}</span>
          <span className="text-[10px] font-bold tracking-widest uppercase">{d.month}</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 pt-6">
        <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">{event.category} · {d.time}</span>
        <h3 className="flex items-start justify-between gap-4 font-display text-3xl">
          {event.title}
          <ArrowUpRight className="h-6 w-6 shrink-0 transition-transform group-hover:rotate-45 group-hover:text-primary" />
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{event.summary}</p>
      </div>
    </TransitionLink>
  );
}
