import SmoothScroll from "@/providers/smooth-scroll-provider";
import { TransitionProvider } from "@/components/animations/page-transition";
import { Preloader } from "@/components/layout/preloader";
import { CustomCursor } from "@/components/layout/custom-cursor";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

/** Public website shell: smooth scroll, preloader, cursor, shader transitions. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CustomCursor />
      <Preloader />
      <SmoothScroll>
        <TransitionProvider>
          <Navbar />
          {children}
          <Footer />
        </TransitionProvider>
      </SmoothScroll>
    </>
  );
}
