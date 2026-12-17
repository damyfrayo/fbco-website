import Image from "next/image";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { DIACONATE } from "@/lib/content";
import { siteImages } from "@/lib/site-images-server";
import { siteConfig } from "@/lib/site";

/** "AB" from "Adebayo Bello", for deacons who don't have a photo yet. */
function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/**
 * Our leadership: the Lead Pastor (with his wife) as one feature card,
 * then the Diaconate (deacons and deaconesses), shown once names are added in lib/content.ts.
 * `detailed` is kept for the About page; both pages show the same layout.
 */
export default async function Leadership({ detailed = false }: { detailed?: boolean }) {
  const img = await siteImages();
  const { leadPastor, pastorWife } = siteConfig.leaders;
  let photoIndex = 0;
  const deacons = DIACONATE.map((d) => ({
    ...d,
    photo: d.image ? img(`leaders.deacon.${++photoIndex}`) : null,
  }));

  return (
    <section className="bg-background py-20 md:py-30">
      <div className="container mx-auto px-container">
        <div className="mb-12 md:mb-16">
          <BlurReveal>
            <h2 className="title">
              Our <span className="text-highlight">leadership</span>
            </h2>
          </BlurReveal>
        </div>

        {/* Lead Pastor */}
        <BlurReveal>
          <article className="group grid items-center gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-14">
            <div className="relative aspect-4/5 w-full max-w-[440px] overflow-hidden rounded-3xl">
              <Image
                src={img("leaders.leadPastor")}
                alt={`${leadPastor.title} ${leadPastor.name} and ${pastorWife.title} ${pastorWife.name}`}
                fill
                sizes="(max-width: 768px) 90vw, 440px"
                className="object-cover object-top transition-transform duration-1000 group-hover:scale-105"
              />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.25em] text-wine-600 uppercase dark:text-wine-300">
                Lead Pastor
              </p>
              <h3 className="mt-3 font-display text-4xl leading-[0.95] lg:text-5xl xl:text-6xl">
                {leadPastor.title} {leadPastor.name}
              </h3>
              <p className="mt-4 text-xl text-muted-foreground md:text-2xl">
                with his wife,{" "}
                <span className="font-semibold text-foreground">
                  {pastorWife.title} {pastorWife.name}
                </span>
              </p>
              <p className={`mt-6 max-w-xl leading-relaxed text-muted-foreground ${detailed ? "text-lg" : ""}`}>
                Together they lead {siteConfig.name} in extending the love of Christ to all nations by
                preaching the Gospel and through discipleship.
              </p>
            </div>
          </article>
        </BlurReveal>

        {/* The Diaconate */}
        {deacons.length > 0 && (
          <div className="mt-20 md:mt-28">
            <BlurReveal>
              <div className="mb-10 flex flex-col gap-2">
                <p className="text-xs font-bold tracking-[0.25em] text-wine-600 uppercase dark:text-wine-300">
                  Deacons &amp; Deaconesses
                </p>
                <h3 className="font-display text-4xl md:text-5xl">The Diaconate</h3>
              </div>
            </BlurReveal>
            {/* Flex-wrap (not grid) so an incomplete last row is centred */}
            <ul className="flex flex-wrap justify-center gap-x-5 gap-y-10">
              {deacons.map((d) => (
                <li key={d.name} className="w-[calc((100%-1.25rem)/2)] sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]">
                  <BlurReveal>
                    <div className="relative aspect-4/5 overflow-hidden rounded-3xl bg-tint-blue">
                      {d.photo ? (
                        <Image
                          src={d.photo}
                          alt={`${d.title} ${d.name}`}
                          fill
                          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw"
                          className="object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <span className="font-display text-6xl text-brand-500/70" aria-hidden>
                            {initials(d.name)}
                          </span>
                        </div>
                      )}
                    </div>
                    {/* Two lines on every card: title and first names, then the surname */}
                    <p className="mt-4 font-display text-[0.95rem] leading-[1.15] sm:text-lg lg:text-[1.3rem] xl:text-[1.45rem]">
                      <span className="block whitespace-nowrap">
                        {d.title} {d.name.split(" ").slice(0, -1).join(" ")}
                      </span>
                      <span className="block text-highlight">{d.name.split(" ").slice(-1)}</span>
                    </p>
                  </BlurReveal>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
