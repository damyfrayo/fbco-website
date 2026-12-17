import Image from "next/image";
import { ArrowRight, Clock, UserRound } from "lucide-react";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { TransitionLink } from "@/components/animations/page-transition";
import { PageHeader } from "@/components/site/page-header";
import { siteImages } from "@/lib/site-images-server";
import { MINISTRIES } from "@/lib/content";

export const dynamic = "force-dynamic";

const description = "Ministries at First Baptist Church, Ojodu: youth, children, choir, men and women, hospitality, evangelism and missions. Find your place and serve.";

export const metadata = {
  title: "Ministries",
  description,
  alternates: { canonical: "/ministries" },
  openGraph: { type: "website", siteName: "First Baptist Church, Ojodu", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "First Baptist Church, Ojodu" }], title: "Ministries | FBC Ojodu", description, url: "/ministries" },
};

export default async function MinistriesPage() {
  const img = await siteImages();
  return (
    <main>
      <PageHeader eyebrow="Serve with us" title={<>Find your <span className="text-highlight">place</span></>} image={img("ministries.banner")}>
        Every member has a gift. Join a ministry, make friends and grow in your faith while you serve.
      </PageHeader>

      <section className="container-void">
        <div className="container mx-auto flex flex-col gap-20 px-container md:gap-28">
          {MINISTRIES.map((m, i) => (
            <BlurReveal key={m.title}>
              <article className={`grid items-center gap-8 md:grid-cols-2 md:gap-14 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
                <div className="relative aspect-4/3 overflow-hidden rounded-3xl">
                  <Image src={img(`home.ministries.${i + 1}`)} alt={m.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                </div>
                <div>
                  <p className="text-xs font-bold tracking-[0.25em] text-wine-600 uppercase dark:text-wine-300">
                    Ministry {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 className="mt-3 font-display text-5xl leading-none md:text-6xl">{m.title}</h2>
                  <p className="mt-5 text-xl leading-relaxed text-muted-foreground">{m.text}</p>
                  {m.details && <p className="mt-4 leading-relaxed text-muted-foreground">{m.details}</p>}
                  {(m.meets || m.leader) && (
                    <ul className="mt-6 space-y-2 text-sm">
                      {m.meets && (
                        <li className="flex items-center gap-2.5">
                          <Clock className="h-4 w-4 text-gold-600" aria-hidden /> {m.meets}
                        </li>
                      )}
                      {m.leader && (
                        <li className="flex items-center gap-2.5">
                          <UserRound className="h-4 w-4 text-gold-600" aria-hidden /> Led by {m.leader}
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              </article>
            </BlurReveal>
          ))}
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="container mx-auto px-container">
          <BlurReveal>
            <div className="flex flex-col items-start justify-between gap-8 rounded-[2.5rem] bg-tint-cream p-10 md:flex-row md:items-center md:p-16">
              <div>
                <h2 className="font-display text-4xl md:text-5xl">Want to get involved?</h2>
                <p className="mt-3 max-w-xl text-lg text-muted-foreground">
                  Register with us and tell us which ministry interests you, or speak to us after any Sunday service.
                </p>
              </div>
              <TransitionLink href="/join" className="group inline-flex h-14 shrink-0 items-center gap-3 rounded-full bg-primary px-9 text-sm font-bold tracking-[0.2em] text-primary-foreground uppercase">
                Join us <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </TransitionLink>
            </div>
          </BlurReveal>
        </div>
      </section>
    </main>
  );
}
