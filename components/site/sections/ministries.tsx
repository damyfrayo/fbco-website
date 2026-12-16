import Image from "next/image";
import { siteImages } from "@/lib/site-images-server";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { MINISTRIES } from "@/lib/content";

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
            <p className="max-w-md text-lg text-muted-foreground">
              Every member has a gift. Join a ministry and grow while you serve.
            </p>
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
