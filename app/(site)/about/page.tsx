import ManifestoFlow from "@/components/effects/manifesto-flow";
import { siteImages } from "@/lib/site-images-server";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { PageHeader } from "@/components/site/page-header";
import Leadership from "@/components/site/sections/leadership";
import Cta from "@/components/site/sections/cta";
import PastorSpotlight from "@/components/site/sections/pastor-spotlight";
import History from "@/components/site/sections/history";
import Image from "next/image";
import { ABOUT, MANIFESTO } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export const metadata = {
  title: "About",
  description:
    "Who we are: the story, beliefs and leadership of First Baptist Church, Ojodu, Lagos, led by Rev'd Dr. Godwin Samson Ayandare.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    siteName: "First Baptist Church, Ojodu",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "First Baptist Church, Ojodu",
      },
    ],
    title: "About | FBC Ojodu",
    description:
      "Who we are: the story, beliefs and leadership of First Baptist Church, Ojodu, Lagos, led by Rev'd Dr. Godwin Samson Ayandare.",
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
        {siteConfig.name}, {siteConfig.region}. Founded {siteConfig.founded}.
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
                  alt="Rev'd Dr. Godwin Samson Ayandare at First Baptist Church, Ojodu"
                  fill
                  sizes="(max-width: 1280px) 100vw, 70vw"
                  className="object-cover object-[50%_25%]"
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
                      alt="Rev'd Dr. and Pastor (Mrs) Ayandare"
                      fill
                      sizes="(max-width: 768px) 340px, 28vw"
                      className="object-cover object-top"
                    />
                  </div>
                  <figcaption className="mx-auto mt-3 max-w-[340px] text-sm text-muted-foreground">
                    Our Lead Pastor, Rev&apos;d Dr. Godwin Samson Ayandare, and Pastor (Mrs) Ruth Ayandare.
                  </figcaption>
                </figure>
              </BlurReveal>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {[
                { label: "Our vision", text: ABOUT.vision },
                { label: "Our mission", text: ABOUT.mission },
              ].map((v) => (
                <BlurReveal key={v.label} className="h-full">
                  <div className="dark h-full rounded-3xl bg-background p-8 text-foreground md:p-10">
                    <p className="text-xs font-bold tracking-[0.3em] text-highlight uppercase">{v.label}</p>
                    <p className="mt-4 text-xl leading-relaxed md:text-2xl">{v.text}</p>
                  </div>
                </BlurReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <History />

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
