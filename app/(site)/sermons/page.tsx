import { ArrowUpRight, PlayCircle } from "lucide-react";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { PageHeader } from "@/components/site/page-header";
import { siteImages } from "@/lib/site-images-server";
import { channelUrl, latestVideos } from "@/lib/youtube";
import { gathering } from "@/lib/content";

export const revalidate = 3600;

const description = "Watch recent sermons and services from First Baptist Church, Ojodu on YouTube.";

export const metadata = {
  title: "Sermons",
  description,
  alternates: { canonical: "/sermons" },
  openGraph: { type: "website", siteName: "First Baptist Church, Ojodu", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "First Baptist Church, Ojodu" }], title: "Sermons | FBC Ojodu", description, url: "/sermons" },
};

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
const fmt = (iso: string) => (iso ? dateFmt.format(new Date(iso)) : "");

export default async function SermonsPage({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const [img, videos, { v }] = await Promise.all([siteImages(), latestVideos(), searchParams]);
  const featured = videos.find((x) => x.id === v) ?? videos[0];
  const rest = videos.filter((x) => x.id !== featured?.id).slice(0, 12);
  const sunday = gathering("sunday-service");

  return (
    <main>
      <PageHeader eyebrow="Watch & listen" title={<>Sermons <span className="text-highlight">&amp; services</span></>} image={img("sermons.banner")} imagePosition="50% 18%">
        Catch up on recent messages, or join us live on YouTube every {sunday.day} from {sunday.time}.
      </PageHeader>

      <section className="container-void">
        <div className="container mx-auto px-container">
          {featured ? (
            <>
              <BlurReveal>
                <div id="player" className="scroll-mt-32">
                  <div className="relative aspect-video overflow-hidden rounded-3xl bg-[#0a0a28]">
                    <iframe
                      key={featured.id}
                      src={`https://www.youtube-nocookie.com/embed/${featured.id}?rel=0`}
                      title={featured.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      loading="lazy"
                      className="absolute inset-0 h-full w-full"
                    />
                  </div>
                  <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold tracking-[0.25em] text-wine-600 uppercase dark:text-wine-300">{fmt(featured.published)}</p>
                      <h2 className="mt-2 max-w-3xl font-display text-3xl leading-tight md:text-5xl">{featured.title}</h2>
                    </div>
                    <a href={channelUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex h-12 items-center gap-2 rounded-full border border-border px-6 text-xs font-bold tracking-[0.2em] uppercase transition-colors hover:border-foreground">
                      All videos on YouTube <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
                    </a>
                  </div>
                </div>
              </BlurReveal>

              {rest.length > 0 && (
                <div className="mt-20">
                  <BlurReveal>
                    <h2 className="title mb-10">
                      Recent <span className="text-highlight">messages</span>
                    </h2>
                  </BlurReveal>
                  <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map((x) => (
                      <li key={x.id}>
                        <BlurReveal>
                          <a href={`/sermons?v=${x.id}#player`} className="group block">
                            <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#0a0a28]">
                              {/* eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnails, already sized */}
                              <img src={x.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                              <span className="absolute inset-0 flex items-center justify-center bg-[#0a0a28]/25 opacity-0 transition-opacity group-hover:opacity-100">
                                <PlayCircle className="h-14 w-14 text-white" />
                              </span>
                            </div>
                            <p className="mt-4 text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">{fmt(x.published)}</p>
                            <p className="mt-1 text-lg leading-snug font-semibold group-hover:underline">{x.title}</p>
                          </a>
                        </BlurReveal>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <BlurReveal>
              <div className="flex flex-col items-start gap-6 rounded-3xl bg-tint-blue p-10 md:p-16">
                <PlayCircle className="h-12 w-12 text-brand-500" />
                <h2 className="font-display text-4xl md:text-5xl">Watch on YouTube</h2>
                <p className="max-w-xl text-lg text-muted-foreground">
                  Our sermons and services are on the church YouTube channel. Subscribe to be told when we go live.
                </p>
                <a href={channelUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex h-14 items-center gap-3 rounded-full bg-primary px-9 text-sm font-bold tracking-[0.2em] text-primary-foreground uppercase">
                  Open our channel <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
                </a>
              </div>
            </BlurReveal>
          )}
        </div>
      </section>
    </main>
  );
}
