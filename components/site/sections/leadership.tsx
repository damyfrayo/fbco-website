import Image from "next/image";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { LEADER_BIOS } from "@/lib/content";
import { siteImages } from "@/lib/site-images-server";
import { siteConfig } from "@/lib/site";

/**
 * Leadership cards. Home page: photo, role, name, one line.
 * About page (`detailed`): adds their ministry roles and a short biography.
 */
export default async function Leadership({
  detailed = false,
}: {
  detailed?: boolean;
}) {
  const img = await siteImages();
  const { generalOverseer, headPastor } = siteConfig.leaders;
  const people = [
    {
      ...generalOverseer,
      ...LEADER_BIOS.generalOverseer,
      image: detailed
        ? img("leaders.generalOverseerAbout")
        : img("leaders.generalOverseer"),
    },
    {
      ...headPastor,
      ...LEADER_BIOS.headPastor,
      role: "Lead Pastor, PCCG Indianapolis",
      image: img("leaders.headPastor"),
    },
  ];
  return (
    <section className="bg-background py-20 md:py-30">
      <div className="container mx-auto px-container">
        <div className="mb-12 flex flex-col gap-4 md:mb-16">
          <BlurReveal>
            <h2 className="title">
              Our <span className="text-highlight">leadership</span>
            </h2>
          </BlurReveal>
        </div>
        <div
          className={`grid gap-12 md:grid-cols-2 ${detailed ? "lg:gap-16" : "lg:gap-12"}`}
        >
          {people.map((p) => (
            <BlurReveal key={p.name}>
              <article className="group">
                {/* Portrait capped so both leaders fit on one screen */}
                <div className="relative aspect-4/5 w-full max-w-[340px] overflow-hidden rounded-3xl">
                  <Image
                    src={p.image}
                    alt={`${p.title} ${p.name}`}
                    fill
                    sizes="(max-width: 768px) 90vw, 340px"
                    className="object-cover object-top transition-transform duration-1000 group-hover:scale-105"
                  />
                </div>
                <p className="mt-6 text-xs font-bold tracking-[0.25em] text-wine-600 dark:text-wine-300 uppercase">
                  {p.role}
                </p>
                <h3 className="mt-2 font-display text-4xl lg:text-[2.6rem] xl:text-5xl">
                  {/* Surname on its own line, so both names line up */}
                  {p.title} {p.name.split(" ").slice(0, -1).join(" ")}
                  <br />
                  {p.name.split(" ").slice(-1)}
                </h3>
                {/* <p className="mt-2 text-muted-foreground">{p.note}</p> */}
                {detailed && (
                  <div className="mt-6 max-w-xl space-y-5">
                    {/* {p.roles.length > 1 && (
                      <ul className="flex flex-wrap gap-2">
                        {p.roles.map((r) => (
                          <li
                            key={r}
                            className="rounded-full bg-tint-blue px-3 py-1.5 text-xs font-medium"
                          >
                            {r}
                          </li>
                        ))}
                      </ul>
                    )} */}
                    {/* {p.bio.map((para) => (
                      <p
                        key={para.slice(0, 24)}
                        className="text-justify leading-relaxed text-muted-foreground hyphens-auto"
                      >
                        {para}
                      </p>
                    ))} */}
                  </div>
                )}
              </article>
            </BlurReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
