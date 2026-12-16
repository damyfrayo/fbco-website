import { CalendarClock, Mail, MapPin, Phone } from "lucide-react";
import { siteImages } from "@/lib/site-images-server";
import Image from "next/image";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { PageHeader } from "@/components/site/page-header";
import { getSetting } from "@/lib/settings";
import { formatClock } from "@/lib/time";

export const metadata = {
  title: "Counseling",
  description: "Pastoral counseling at PCCG Indianapolis: see available session times or reach out to our resident pastor for prayer and support.",
  alternates: { canonical: "/counseling" },
  openGraph: { type: "website", siteName: "Prayer Centre Church of God Indianapolis", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Prayer Centre Church of God, Indianapolis" }], title: "Counseling | PCCG Indianapolis", description: "Pastoral counseling at PCCG Indianapolis: see available session times or reach out to our resident pastor for prayer and support.", url: "/counseling" },
};
export const dynamic = "force-dynamic";

export default async function CounselingPage() {
  const img = await siteImages();
  const c = await getSetting("counseling");
  const hasContact = Boolean(c.pastorPhone || c.pastorEmail);

  const contactCard = (
    <div className="overflow-hidden rounded-3xl bg-tint-cream">
      <div className="relative aspect-16/10 w-full">
        <Image src={img("counseling.pastor")} alt={c.pastorName} fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover object-[50%_20%]" />
      </div>
      <div className="p-8 md:p-10">
      <p className="text-xs font-bold tracking-[0.25em] text-wine-600 dark:text-wine-300 uppercase">Talk to a pastor</p>
      <h2 className="mt-3 font-display text-4xl">Reach out to {c.pastorName}</h2>
      {hasContact ? (
        <ul className="mt-6 space-y-3 text-lg">
          {c.pastorPhone && (
            <li>
              <a href={`tel:${c.pastorPhone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-3 hover:text-highlight">
                <Phone className="h-5 w-5 text-highlight" /> {c.pastorPhone}
              </a>
            </li>
          )}
          {c.pastorEmail && (
            <li>
              <a href={`mailto:${c.pastorEmail}`} className="inline-flex items-center gap-3 break-all hover:text-highlight">
                <Mail className="h-5 w-5 shrink-0 text-highlight" /> {c.pastorEmail}
              </a>
            </li>
          )}
        </ul>
      ) : (
        <p className="mt-6 text-lg text-muted-foreground">Speak to any of our pastors after a service and they will connect you.</p>
      )}
      </div>
    </div>
  );

  return (
    <main>
      <PageHeader eyebrow="Care & support" title="Counseling" image={img("counseling.banner")}>
        Life gets heavy. You don&apos;t have to carry it alone. Our pastors are here to listen, pray with you and walk with you.
      </PageHeader>

      <section className="container-void">
        <div className="container mx-auto px-container">
          {c.enabled && c.slots.length > 0 ? (
            <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
              <div>
                <BlurReveal>
                  <h2 className="title">
                    Counseling <span className="text-highlight">hours</span>
                  </h2>
                </BlurReveal>
                <div className="mt-10 grid gap-4 sm:grid-cols-2">
                  {c.slots.map((s, i) => (
                    <BlurReveal key={i}>
                      <div className="rounded-3xl border border-border p-7">
                        <p className="font-display text-4xl">{s.day}</p>
                        <p className="mt-2 inline-flex items-center gap-2 text-lg text-muted-foreground">
                          <CalendarClock className="h-5 w-5 text-highlight" /> {formatClock(s.start)} to {formatClock(s.end)}
                        </p>
                      </div>
                    </BlurReveal>
                  ))}
                </div>
                {c.location && (
                  <p className="mt-8 inline-flex items-center gap-2 text-lg">
                    <MapPin className="h-5 w-5 text-highlight" /> {c.location}
                  </p>
                )}
                {c.howToBook && <p className="mt-6 max-w-xl text-lg whitespace-pre-line text-muted-foreground">{c.howToBook}</p>}
                {c.note && <p className="mt-4 max-w-xl whitespace-pre-line text-muted-foreground">{c.note}</p>}
              </div>
              <BlurReveal>{contactCard}</BlurReveal>
            </div>
          ) : (
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <BlurReveal>
                <div>
                  <h2 className="title">
                    No sessions <span className="text-highlight">right now</span>
                  </h2>
                  <p className="mt-6 max-w-lg text-lg text-muted-foreground">
                    Counseling sessions are not running at the moment. If you need someone to talk to or pray with, please reach out to
                    {" "}{c.pastorName} directly. We would love to hear from you.
                  </p>
                  {c.note && <p className="mt-4 max-w-lg whitespace-pre-line text-muted-foreground">{c.note}</p>}
                </div>
              </BlurReveal>
              <BlurReveal>{contactCard}</BlurReveal>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
