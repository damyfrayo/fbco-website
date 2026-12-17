import { BlurReveal } from "@/components/effects/blur-reveal";
import { siteImages } from "@/lib/site-images-server";
import { PageHeader } from "@/components/site/page-header";
import { PrayerForm } from "@/components/site/prayer-form";
import { issueFormToken } from "@/lib/spam";
import { gathering } from "@/lib/content";

export const dynamic = "force-dynamic";

const description = "Send a prayer request to the pastoral team at First Baptist Church, Ojodu. Every request is read and prayed over in confidence.";

export const metadata = {
  title: "Prayer requests",
  description,
  alternates: { canonical: "/prayer" },
  openGraph: { type: "website", siteName: "First Baptist Church, Ojodu", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "First Baptist Church, Ojodu" }], title: "Prayer requests | FBC Ojodu", description, url: "/prayer" },
};

export default async function PrayerPage() {
  const img = await siteImages();
  const prayer = gathering("prayer");
  return (
    <main>
      <PageHeader eyebrow="We pray with you" title={<>Prayer <span className="text-highlight">requests</span></>} image={img("prayer.banner")}>
        Whatever you are carrying, you don&apos;t have to carry it alone. Tell us how we can pray for you.
      </PageHeader>
      <section className="container-void">
        <div className="container mx-auto grid gap-16 px-container xl:grid-cols-[1fr_2fr] xl:gap-32">
          <BlurReveal>
            <div className="space-y-6">
              <h2 className="title">
                How we <span className="text-highlight">pray</span>
              </h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                Your request goes only to our pastoral team. It is never shown on the website. You can leave your name out if you prefer.
              </p>
              <p className="text-lg leading-relaxed text-muted-foreground">
                You are also welcome to join us in person at the {prayer.title}, {prayer.day}s at {prayer.time}.
              </p>
              <blockquote className="border-l-2 border-gold-400 pl-5 font-serif text-2xl italic">
                &ldquo;The effectual fervent prayer of a righteous man availeth much.&rdquo;
                <span className="mt-2 block font-sans text-sm not-italic text-muted-foreground">James 5:16 (KJV)</span>
              </blockquote>
            </div>
          </BlurReveal>
          <BlurReveal>
            <PrayerForm formToken={issueFormToken()} />
          </BlurReveal>
        </div>
      </section>
    </main>
  );
}
