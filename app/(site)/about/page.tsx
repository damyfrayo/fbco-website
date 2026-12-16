import ManifestoFlow from "@/components/effects/manifesto-flow";
import { siteImages } from "@/lib/site-images-server";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { PageHeader } from "@/components/site/page-header";
import Leadership from "@/components/site/sections/leadership";
import Cta from "@/components/site/sections/cta";
import PastorSpotlight from "@/components/site/sections/pastor-spotlight";
import Image from "next/image";
import { ABOUT, MANIFESTO } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export const metadata = {
  title: "About",
  description:
    "Who we are: the story, beliefs and leadership of Prayer Centre Church of God, Indianapolis, led by Pastor Victor Oluwamodede.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    siteName: "Prayer Centre Church of God Indianapolis",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Prayer Centre Church of God, Indianapolis",
      },
    ],
    title: "About | PCCG Indianapolis",
    description:
      "Who we are: the story, beliefs and leadership of Prayer Centre Church of God, Indianapolis, led by Pastor Victor Oluwamodede.",
    url: "/about",
  },
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const img = await siteImages();
  return (
    <main>
      <PageHeader
        eyebrow="About us"
        title="Who we are"
        image={img("about.banner")}
      >
        {siteConfig.name} {siteConfig.tagline}, {siteConfig.location}.
      </PageHeader>

      <section className="container-void">
        <div className="container mx-auto flex flex-col gap-12 px-container xl:flex-row xl:gap-32">
          <div className="xl:w-1/4">
            <BlurReveal>
              <h2 className="title mt-4">Our story</h2>
            </BlurReveal>
          </div>
          <div className="flex flex-col gap-10 xl:w-3/4">
            <BlurReveal>
              <div className="relative aspect-video overflow-hidden rounded-3xl">
                <Image
                  src={img("about.story")}
                  alt="Worship at PCCG Indianapolis"
                  fill
                  sizes="(max-width: 1280px) 100vw, 70vw"
                  className="object-cover"
                />
              </div>
            </BlurReveal>
            <BlurReveal>
              <p className="max-w-3xl text-xl leading-relaxed font-medium text-foreground md:text-2xl md:text-justify hyphens-auto">
                {ABOUT.story[0]}
              </p>
            </BlurReveal>
            <div className="grid items-center gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-12">
              <BlurReveal>
                <p className="text-lg leading-relaxed text-muted-foreground md:text-justify hyphens-auto">
                  {ABOUT.story[1]}
                </p>
              </BlurReveal>
              <BlurReveal>
                <figure>
                  <div className="relative mx-auto aspect-[3/4] max-w-[340px] overflow-hidden rounded-3xl">
                    <Image
                      src={img("about.storyPortrait")}
                      alt="Prophet Samson Oluwamodede with Pastor Victor Oluwamodede in the United States"
                      fill
                      sizes="(max-width: 768px) 340px, 28vw"
                      className="object-cover object-top"
                    />
                  </div>
                  <figcaption className="mx-auto mt-3 max-w-[340px] text-sm text-muted-foreground">
                    Our G.O & Pastor Victor on evangelical mission in the United
                    States.
                  </figcaption>
                </figure>
              </BlurReveal>
            </div>
          </div>
        </div>
      </section>

      <ManifestoFlow items={MANIFESTO} />

      <section className="container-void">
        <div className="container mx-auto px-container">
          <div className="mb-16 flex flex-col gap-4">
            <BlurReveal>
              <h2 className="title">
                What we <span className="text-highlight">believe</span>
              </h2>
            </BlurReveal>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {ABOUT.beliefs.map((b) => (
              <BlurReveal key={b.title} className="h-full">
                <div className="group flex h-full flex-col gap-6 rounded-3xl bg-tint-cream p-8 md:p-10">
                  <h3 className="font-display text-4xl transition-colors group-hover:text-highlight md:text-5xl">
                    {b.title}
                  </h3>
                  <p className="leading-relaxed text-muted-foreground">
                    {b.text}
                  </p>
                </div>
              </BlurReveal>
            ))}
          </div>
        </div>
      </section>

      <Leadership detailed />
      <PastorSpotlight />
      <Cta />
    </main>
  );
}
