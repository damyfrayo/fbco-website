import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { TransitionLink } from "@/components/animations/page-transition";
import { CHURCH_FAMILY } from "@/lib/content";

export default function ChurchFamily() {
  const [a, b, c, d] = CHURCH_FAMILY.images;
  return (
    <section className="container-void bg-tint-blue">
      <div className="container mx-auto grid items-center gap-16 px-container lg:grid-cols-2 lg:gap-24">
        <div className="grid grid-cols-2 gap-4">
          <BlurReveal className="relative aspect-3/4 overflow-hidden rounded-3xl"><Image src={a} alt="Church members" fill sizes="25vw" className="object-cover" /></BlurReveal>
          <div className="flex flex-col gap-4 pt-16">
            <BlurReveal className="relative aspect-square overflow-hidden rounded-3xl"><Image src={b} alt="Church members" fill sizes="25vw" className="object-cover" /></BlurReveal>
            <BlurReveal className="relative aspect-square overflow-hidden rounded-3xl"><Image src={c} alt="Church members" fill sizes="25vw" className="object-cover" /></BlurReveal>
          </div>
          <BlurReveal className="relative col-span-2 aspect-video overflow-hidden rounded-3xl"><Image src={d} alt="Church members" fill sizes="50vw" className="object-cover" /></BlurReveal>
        </div>
        <div className="flex flex-col gap-6">
          <BlurReveal>
            <h2 className="title">
              One church, <span className="text-highlight">many families</span>
            </h2>
          </BlurReveal>
          <BlurReveal><p className="max-w-lg text-lg leading-relaxed text-muted-foreground md:text-xl">{CHURCH_FAMILY.text}</p></BlurReveal>
          <BlurReveal>
            <TransitionLink href="/join" className="group mt-4 inline-flex h-14 items-center gap-3 rounded-full bg-primary px-9 text-sm font-bold tracking-[0.2em] text-primary-foreground uppercase transition-transform hover:-translate-y-0.5">
              Become a member <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </TransitionLink>
          </BlurReveal>
        </div>
      </div>
    </section>
  );
}
