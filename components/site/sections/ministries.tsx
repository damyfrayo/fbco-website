import Image from "next/image";
import { siteImages } from "@/lib/site-images-server";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { MINISTRIES } from "@/lib/content";
import { ArrowRight } from "lucide-react";
import { TransitionLink } from "@/components/animations/page-transition";

export default async function Ministries() {
  const img = await siteImages();
  return (
    <section className="container-void bg-background">
      <div className="container mx-auto px-container">
        <div className="mb-16 md:mb-22 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="flex flex-col gap-4">
            <BlurReveal>
              <h2 className="title">
                Find your <span className="text-highlight">place</span>
              </h2>
            </BlurReveal>
          </div>
          <BlurReveal>
            <div className="max-w-md">
              <p className="text-lg text-muted-foreground">
                Every member has a gift. Join a ministry and grow while you serve.
              </p>
              <TransitionLink href="/ministries" className="group mt-4 inline-flex items-center gap-2 font-semibold">
                <span className="border-b-2 border-foreground/30 pb-0.5 transition-colors group-hover:border-foreground">All ministries</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </TransitionLink>
            </div>
          </BlurReveal>
        </div>
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {MINISTRIES.map((m, i) => (
            <BlurReveal key={m.title}>
              <article className="group">
                <div className="relative aspect-4/3 overflow-hidden rounded-3xl">
                  <Image
                    src={img(`home.ministries.${i + 1}`)}
                    alt={m.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-6 font-display text-3xl">{m.title}</h3>
                <p className="mt-2 text-muted-foreground">{m.text}</p>
              </article>
            </BlurReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
