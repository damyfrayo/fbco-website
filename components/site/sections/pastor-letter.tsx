import Image from "next/image";
import { PaperReveal } from "@/components/animations/paper-reveal";
import { PASTOR_LETTER } from "@/lib/content";
import { siteImages } from "@/lib/site-images-server";
import { siteConfig } from "@/lib/site";

/** Compact: heading beside the folded letter, one screen tall on desktop. */
export default async function PastorLetter() {
  const img = await siteImages();
  const { seniorPastor } = siteConfig.leaders;
  return (
    <div className="dark bg-background text-foreground">
      <PaperReveal
        aside={
          <div className="flex items-end gap-5 sm:gap-8">
            {/* Cut-out of the Senior Pastor and his wife beside the heading */}
            <div className="relative aspect-[1004/1100] w-[55%] max-w-[400px] shrink-0">
              <Image
                src={img("home.pastorLetter")}
                alt={`${seniorPastor.title} ${seniorPastor.name} and Pastor (Mrs) Ruth Ayandare`}
                fill
                sizes="(max-width: 640px) 55vw, 400px"
                className="object-contain object-bottom"
              />
            </div>
            <div className="min-w-0 pb-2">
              <h2 className="title">
                A note from <span className="text-highlight">our pastor</span>
              </h2>
              <p className="mt-6 text-lg font-semibold sm:text-xl">
                {seniorPastor.title} {seniorPastor.name}
              </p>
              <p className="mt-1 text-xs tracking-[0.2em] text-muted-foreground uppercase">
                Senior Pastor
              </p>
              <p className="mt-6 hidden max-w-sm text-muted-foreground sm:block">
                Scroll on and the letter unfolds.
              </p>
            </div>
          </div>
        }
      >
        <div className="flex items-center justify-between gap-6">
          <Image src="/logo.png" alt="" width={56} height={56} />
          <span className="font-sans text-[10px] font-semibold tracking-[0.3em] text-[#5b5f7a] uppercase">
            {siteConfig.location}
          </span>
        </div>
        <h3 className="text-[clamp(2rem,3vw,3rem)] leading-none">
          {PASTOR_LETTER.heading}
        </h3>
        {PASTOR_LETTER.paragraphs.map((p) => (
          <p
            key={p}
            className="text-[clamp(1.05rem,1.25vw,1.35rem)] leading-snug"
          >
            {p}
          </p>
        ))}
        <div className="pt-2">
          <p className="text-[clamp(1.05rem,1.25vw,1.35rem)]">
            {PASTOR_LETTER.signOff}
          </p>
          <p className="text-[clamp(1.5rem,2vw,2.1rem)] text-[#11103a] italic">
            {seniorPastor.title} {seniorPastor.name}
          </p>
        </div>
      </PaperReveal>
    </div>
  );
}
