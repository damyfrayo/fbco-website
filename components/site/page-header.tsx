import Image from "next/image";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { BibleLine } from "@/components/illustrations";

/**
 * Inner-page header. With `image`, it becomes a full-width photo banner under a navy veil
 * (white text); without one it falls back to the light tint panel with the Bible line art.
 */
export function PageHeader({
  eyebrow,
  title,
  image,
  imagePosition = "center",
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  image?: string;
  imagePosition?: string;
  children?: React.ReactNode;
}) {
  if (image) {
    return (
      <header className="dark relative flex min-h-[70svh] items-end overflow-hidden bg-[#0a0a28] px-container pt-40 pb-16 text-white md:min-h-[78svh] md:pb-24">
        <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" style={{ objectPosition: imagePosition }} />
        <div aria-hidden className="absolute inset-0 bg-[#0a0a28]/60" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-[#0a0a28]/90 to-transparent" />
        <div className="relative mx-auto w-full max-w-7xl">
          <BlurReveal>
            <p className="mb-6 text-xs font-bold tracking-[0.3em] text-gold-400 uppercase">{eyebrow}</p>
          </BlurReveal>
          <BlurReveal>
            <h1 className="max-w-4xl font-display text-[clamp(3.25rem,8vw,8rem)] leading-[0.92]">{title}</h1>
          </BlurReveal>
          {children && (
            <BlurReveal>
              <div className="mt-8 max-w-2xl text-lg leading-relaxed text-white/80 md:text-xl">{children}</div>
            </BlurReveal>
          )}
        </div>
      </header>
    );
  }
  return (
    <header className="relative overflow-hidden bg-tint-blue px-container pt-40 pb-20 md:pt-52 md:pb-28">
      <BibleLine className="pointer-events-none absolute right-[-4%] bottom-[-10%] hidden w-[46%] text-brand-300/60 md:block dark:text-brand-600/40" strokeWidth={1.5} />
      <div className="relative mx-auto max-w-7xl">
        <BlurReveal>
          <p className="title-counter mb-6">{eyebrow}</p>
        </BlurReveal>
        <BlurReveal>
          <h1 className="max-w-4xl font-display text-[clamp(3.25rem,8vw,8rem)] leading-[0.92]">{title}</h1>
        </BlurReveal>
        {children && (
          <BlurReveal>
            <div className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">{children}</div>
          </BlurReveal>
        )}
      </div>
    </header>
  );
}
