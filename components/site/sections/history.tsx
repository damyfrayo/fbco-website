import { BlurReveal } from "@/components/effects/blur-reveal";
import { HISTORY } from "@/lib/content";

/** Church history timeline. Renders nothing until there are at least two milestones. */
export default function History() {
  if (HISTORY.length < 2) return null;
  return (
    <section className="container-void bg-tint-blue">
      <div className="container mx-auto px-container">
        <BlurReveal>
          <h2 className="title mb-14">
            Our <span className="text-highlight">journey</span>
          </h2>
        </BlurReveal>
        <ol className="relative ml-3 border-l-2 border-brand-300/60 md:ml-0 md:border-l-0">
          {HISTORY.map((h, i) => (
            <li key={`${h.year}-${h.title}`} className="relative pb-12 pl-8 last:pb-0 md:grid md:grid-cols-[10rem_minmax(0,1fr)] md:gap-10 md:pl-0">
              <span aria-hidden className="absolute top-2 -left-[9px] h-4 w-4 rounded-full border-2 border-brand-500 bg-background md:hidden" />
              <BlurReveal>
                <p className="font-display text-4xl text-brand-500 md:text-right md:text-5xl">{h.year}</p>
              </BlurReveal>
              <BlurReveal>
                <div className={`md:border-l-2 md:border-brand-300/60 md:pl-10 ${i === HISTORY.length - 1 ? "" : "md:pb-4"}`}>
                  <h3 className="font-display text-2xl md:text-3xl">{h.title}</h3>
                  {h.text && <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">{h.text}</p>}
                </div>
              </BlurReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
