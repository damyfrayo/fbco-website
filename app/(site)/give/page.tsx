import { ArrowUpRight } from "lucide-react";
import { siteImages } from "@/lib/site-images-server";
import { BlurReveal } from "@/components/effects/blur-reveal";
import Image from "next/image";
import { getSetting } from "@/lib/settings";

export const metadata = {
  title: "Give",
  description: "Give to Prayer Centre Church of God, Indianapolis. Ways to give online and in person to support the work of the ministry.",
  alternates: { canonical: "/give" },
  openGraph: { type: "website", siteName: "Prayer Centre Church of God Indianapolis", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Prayer Centre Church of God, Indianapolis" }], title: "Give | PCCG Indianapolis", description: "Give to Prayer Centre Church of God, Indianapolis. Ways to give online and in person to support the work of the ministry.", url: "/give" },
};
export const dynamic = "force-dynamic";

export default async function GivePage() {
  const img = await siteImages();
  const giving = await getSetting("giving");
  const ways = giving.otherWays.split("\n").map((l) => l.trim()).filter(Boolean);

  return (
    <main>
      <section className="dark relative flex min-h-[70svh] items-end overflow-hidden bg-[#0a0a28] px-container pt-40 pb-16 text-white md:min-h-[78svh] md:pb-24">
        <Image src={img("give.banner")} alt="" fill priority sizes="100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-[#0a0a28]/60" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-[#0a0a28]/90 to-transparent" />
        <div className="relative mx-auto w-full max-w-7xl">
          <BlurReveal>
            <h1 className="max-w-4xl font-display text-[clamp(3.25rem,8vw,8rem)] leading-[0.92]">
              Give to <span className="text-highlight">PCCG Indianapolis</span>
            </h1>
          </BlurReveal>
          <BlurReveal>
            <p className="mt-6 max-w-xl text-lg text-white/80 md:text-xl">{giving.intro}</p>
          </BlurReveal>
          {giving.onlineUrl && (
            <BlurReveal>
              <a href={giving.onlineUrl} target="_blank" rel="noopener noreferrer" className="group mt-10 inline-flex h-14 items-center gap-3 rounded-full bg-primary px-9 text-sm font-bold tracking-[0.2em] text-primary-foreground uppercase transition-transform hover:-translate-y-0.5">
                {giving.onlineLabel} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
              </a>
            </BlurReveal>
          )}
        </div>
      </section>

      <section className="container-void">
        <div className="container mx-auto grid gap-12 px-container lg:grid-cols-[1fr_1.4fr] lg:gap-24">
          <BlurReveal>
            <h2 className="title">
              Ways to <span className="text-highlight">give</span>
            </h2>
          </BlurReveal>
          <div>
            {ways.length > 0 ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {ways.map((w) => (
                  <BlurReveal key={w}>
                    <li className="rounded-3xl bg-tint-cream p-7 text-lg">{w}</li>
                  </BlurReveal>
                ))}
              </ul>
            ) : (
              <p className="text-lg text-muted-foreground">
                You can give in person during any of our services. Online giving details will be added here soon.
              </p>
            )}
            <p className="mt-10 max-w-xl text-muted-foreground">
              &ldquo;Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver.&rdquo; 2 Corinthians 9:7
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
