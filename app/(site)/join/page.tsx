import { BlurReveal } from "@/components/effects/blur-reveal";
import { siteImages } from "@/lib/site-images-server";
import { PageHeader } from "@/components/site/page-header";
import { JoinForm } from "@/components/site/join-form";
import Image from "next/image";
import { issueFormToken } from "@/lib/spam";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Join us",
  description: "Register as a member of Prayer Centre Church of God, Indianapolis, and get updates on services, programs and events.",
  alternates: { canonical: "/join" },
  openGraph: { type: "website", siteName: "Prayer Centre Church of God Indianapolis", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Prayer Centre Church of God, Indianapolis" }], title: "Join us | PCCG Indianapolis", url: "/join" },
};

export default async function JoinPage() {
  const img = await siteImages();
  return (
    <main>
      <PageHeader eyebrow="Become a member" title="Join the family" image={img("join.banner")} imagePosition="50% 35%">
        Tell us a little about yourself. We&apos;ll keep you in the loop about services, programs and events.
      </PageHeader>
      <section className="container-void">
        <div className="container mx-auto grid gap-16 px-container xl:grid-cols-[1fr_2fr] xl:gap-32">
          <BlurReveal>
            <div className="space-y-6">
              <h2 className="title">Your details</h2>
              <p className="text-muted-foreground">
                We only use your details to stay in touch with you. You can ask us to remove them at any time.
              </p>
              <div className="relative mt-6 aspect-4/5 overflow-hidden rounded-3xl">
                <Image src={img("join.photo")} alt="Church family at PCCG Indianapolis" fill sizes="(max-width: 1280px) 100vw, 30vw" className="object-cover" />
              </div>
            </div>
          </BlurReveal>
          <BlurReveal>
            <JoinForm formToken={issueFormToken()} />
          </BlurReveal>
        </div>
      </section>
    </main>
  );
}
