import { Fragment } from "react";

const DEFAULT_WORDS = ["Prayer", "Worship", "The Word", "Deliverance", "Family", "Indianapolis"];

/**
 * Scrolling "tape" band (reference: joincci.org). Pure CSS marquee, slightly tilted,
 * pauses on hover and stops for people who prefer reduced motion.
 */
export default function Tape({ words = DEFAULT_WORDS, tone = "navy" }: { words?: string[]; tone?: "navy" | "gold" }) {
  const row = (
    <div className="flex shrink-0 items-center gap-8 pr-8 md:gap-12 md:pr-12" aria-hidden>
      {[...words, ...words].map((w, i) => (
        <Fragment key={i}>
          <span className="font-display text-3xl whitespace-nowrap md:text-5xl">{w}</span>
          <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 md:h-7 md:w-7 ${tone === "navy" ? "text-gold-400" : "text-[#11103a]"}`} fill="currentColor">
            <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
          </svg>
        </Fragment>
      ))}
    </div>
  );
  return (
    <section aria-label={words.join(", ")} className="relative z-10 overflow-hidden py-6 md:py-10">
      <div
        className={`tape group flex -rotate-2 overflow-hidden py-4 md:py-6 ${
          tone === "navy" ? "bg-[#11103a] text-white" : "bg-gold-500 text-[#11103a]"
        } -mx-4 w-[calc(100%+2rem)]`}
      >
        <div className="tape-track flex group-hover:[animation-play-state:paused]">
          {row}
          {row}
        </div>
      </div>
    </section>
  );
}
