"use client";

const Separator = () => (
    <div className="aspect-square h-3 w-3 rounded-full bg-foreground/10 sm:h-4 sm:w-4 md:h-5 md:w-5 xl:h-6 xl:w-6" />
);

export default function ManifestoFlow({
  items,
  reverse = false,
}: {
  items: string[];
  reverse?: boolean;
}) {
  const manifestoItems = items;

  return (
    <div className="relative w-full overflow-hidden border-y border-border/50 py-10 select-none pointer-events-none bg-background">

      <div className="flex w-full overflow-hidden marquee-track pointer-events-auto">

        <div className={`animate-scroll flex min-w-full shrink-0 items-center justify-around gap-8 pr-8 xl:gap-16 xl:pr-16 ${reverse ? 'direction-reverse' : ''}`}>
          {manifestoItems.map((item: string, index: number) => (
            <div key={`t1-${index}`} className="flex items-center gap-8 xl:gap-16">
              <span
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-display uppercase text-foreground/15 whitespace-nowrap"
              >
                {item}
              </span>
              <Separator />
            </div>
          ))}
        </div>

        <div className={`animate-scroll flex min-w-full shrink-0 items-center justify-around gap-8 pr-8 xl:gap-16 xl:pr-16 ${reverse ? 'direction-reverse' : ''}`}>
          {manifestoItems.map((item: string, index: number) => (
            <div key={`t2-${index}`} className="flex items-center gap-8 xl:gap-16">
              <span
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-display uppercase text-foreground/15 whitespace-nowrap"
              >
                {item}
              </span>
              <Separator />
            </div>
          ))}
        </div>

      </div>

    </div>
  );
}