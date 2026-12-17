"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useTransform, useMotionTemplate, useMotionValueEvent } from "framer-motion";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { QuickLinksMenu, QuickLinksPills } from "@/components/layout/quick-links";
import { TransitionLink } from "@/components/animations/page-transition";
import { NAV_LINKS, JOIN_LINK, siteConfig } from "@/lib/site";
import { useLenis } from "@/providers/smooth-scroll-provider";

export default function Navbar() {
  const lenis = useLenis();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [dimensions, setDimensions] = useState({
    screenWidth: 1920,
    containerWidth: 1280,
    scrollHeight: 800,
  });

  const dummyRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuId = useId();

  const { scrollY } = useScroll();
  const pathname = usePathname();
  const [pastHero, setPastHero] = useState(false);
  // Pages that open with a dark photo banner (home hero, inner-page photo headers, event pages).
  const darkTop = pathname === "/" || /^\/(about|events|counseling|give|contact|join|sermons|ministries|prayer)(\/|$)/.test(pathname);
  const bannerRatio = pathname === "/" ? 0.85 : 0.6;
  useMotionValueEvent(scrollY, "change", (v) => setPastHero(v > window.innerHeight * bannerRatio));
  // Frosted navy bar + white text while the navbar floats over a dark photo banner.
  const overHero = darkTop && !pastHero && !isMobileMenuOpen;
  useEffect(() => {
    // Re-check after navigating, since the new page may start at a different scroll position.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with the current scroll on route change
    setPastHero(window.scrollY > window.innerHeight * bannerRatio);
  }, [pathname, bannerRatio]);

  const bgOpacity = useTransform(scrollY, [0, dimensions.scrollHeight], [0, 1]);
  const backdropBlur = useTransform(scrollY, [0, dimensions.scrollHeight], [0, 16]);
  const backdropFilter = useMotionTemplate`blur(${backdropBlur}px)`;

  const py = useTransform(scrollY, [0, dimensions.scrollHeight], [24, 12]);

  const startWidth = Math.max(dimensions.screenWidth, dimensions.containerWidth);
  const navMaxWidth = useTransform(scrollY, [0, dimensions.scrollHeight], [startWidth, dimensions.containerWidth]);

  const navLinks = NAV_LINKS;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateDimensions = () => {
      setDimensions({
        screenWidth: window.innerWidth,
        scrollHeight: window.innerHeight,
        containerWidth: dummyRef.current ? dummyRef.current.getBoundingClientRect().width : 1280,
      });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  useEffect(() => {
    const overflowVal = isMobileMenuOpen ? "hidden" : "";
    document.body.style.overflow = overflowVal;
    document.documentElement.style.overflow = overflowVal;

    if (isMobileMenuOpen) {
      lenis?.stop();
    } else {
      lenis?.start();
    }

    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
  }, [isMobileMenuOpen, lenis]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const menuButton = menuButtonRef.current;
    const header = headerRef.current;
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setIsMobileMenuOpen(false);
    };
    const focusMenu = () => mobileMenuRef.current?.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });
    const frame = requestAnimationFrame(focusMenu);

    const handleKeyDown = (event: KeyboardEvent) => {
      // Radix dropdowns manage their own keyboard navigation and Escape key.
      if (event.defaultPrevented || (event.target instanceof Element && event.target.closest('[data-slot="dropdown-menu-content"]'))) return;

      if (event.key === "Escape") {
        event.preventDefault();
        setIsMobileMenuOpen(false);
      } else if (event.key === "Tab") {
        const controls = Array.from(headerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])
          .filter(element => element.getClientRects().length > 0);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    const containFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      if (headerRef.current?.contains(event.target) || event.target.closest('[data-slot="dropdown-menu-content"]')) return;
      focusMenu();
    };

    closeOnDesktop();
    desktop.addEventListener("change", closeOnDesktop);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", containFocus);

    return () => {
      cancelAnimationFrame(frame);
      desktop.removeEventListener("change", closeOnDesktop);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", containFocus);
      if (menuButton?.isConnected && menuButton.getClientRects().length) {
        menuButton.focus({ preventScroll: true });
      } else {
        header?.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true });
      }
    };
  }, [isMobileMenuOpen]);

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <motion.header
      ref={headerRef}
      role={isMobileMenuOpen ? "dialog" : undefined}
      aria-modal={isMobileMenuOpen ? true : undefined}
      aria-label={isMobileMenuOpen ? "Site menu" : undefined}
      style={{
        paddingTop: py,
        paddingBottom: py,
      }}
      className={`fixed top-0 left-0 right-0 z-100 text-foreground transition-colors duration-300 ${overHero ? "dark" : ""}`}
    >
      <div ref={dummyRef} className="container invisible absolute pointer-events-none -z-50" />

      {/* Frosted navy glass while over the home hero, so links stay readable over the moving photos */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 -z-20 border-b border-white/10 bg-[#0a0a28]/55 backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-300 ${
          overHero ? "opacity-100" : "opacity-0"
        }`}
      />

      <motion.div
        style={{
          opacity: bgOpacity,
          backdropFilter,
          WebkitBackdropFilter: backdropFilter,
        }}
        className="absolute inset-0 bg-background/75 border-b border-border/40 -z-10 pointer-events-none"
      />

      <motion.nav
        style={{
          maxWidth: navMaxWidth,
        }}
        className="mx-auto px-container flex items-center justify-between w-full"
      >
        <TransitionLink
          href="/"
          onClick={closeMenu}
          className="relative z-110 flex items-center gap-3 group"
        >
          <Image src="/logo.png" alt="" width={40} height={40} priority className="h-9 w-9 sm:h-10 sm:w-10" />
          <span className="flex flex-col font-display leading-[1.05] text-foreground transition-all duration-300 group-hover:opacity-70">
            <span className="text-[0.8rem] tracking-[0.04em] sm:text-sm">First Baptist Church</span>
            <span className="text-[0.8rem] tracking-[0.18em] text-highlight sm:text-sm">Ojodu</span>
          </span>
        </TransitionLink>

        <div className="hidden xl:flex items-center gap-8">
          <ul className="flex items-center gap-6">
            {navLinks.map((link) => (
              <li key={link.name}>
                <TransitionLink
                  href={link.href}
                  className={`relative text-xs font-semibold uppercase tracking-[0.2em] transition-colors hover:text-foreground group py-2 outline-none focus-visible:text-foreground ${overHero ? "text-white/90" : "text-muted-foreground"}`}
                >
                  {link.name}
                  <span className="absolute bottom-0 left-0 w-0 h-px bg-foreground transition-all duration-300 group-hover:w-full" />
                </TransitionLink>
              </li>
            ))}
            <li>
              <QuickLinksMenu />
            </li>
          </ul>

          <div className="flex items-center gap-3">
            <TransitionLink
              href={JOIN_LINK.href}
              className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-primary-foreground transition-opacity hover:opacity-85"
            >
              {JOIN_LINK.name}
            </TransitionLink>
          </div>
        </div>

        <div className="flex xl:hidden items-center gap-4">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMobileMenuOpen(prev => !prev)}
            className="relative z-110 p-2 text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls={isMobileMenuOpen ? mobileMenuId : undefined}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            ref={mobileMenuRef}
            id={mobileMenuId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-90 bg-background xl:hidden flex flex-col h-dvh w-screen"
          >
            
            <div className="flex flex-col flex-1 pt-24 sm:pt-32 pb-24 sm:pb-12 px-container overflow-y-auto relative z-10">
              <ul className="flex flex-col gap-6 sm:gap-8">
                {navLinks.map((link, i) => (
                  <motion.li
                    key={link.name}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.1 + (i * 0.05),
                      duration: 0.5,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                  >
                    <TransitionLink
                      href={link.href}
                      onClick={closeMenu}
                      className="group flex items-baseline"
                    >
                      <span className="text-4xl font-black tracking-tighter uppercase text-foreground transition-all duration-300 group-hover:pl-4 group-hover:text-primary">
                        {link.name}
                      </span>
                    </TransitionLink>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-8 flex flex-col gap-8"
              >
                <QuickLinksPills onNavigate={closeMenu} />
                <div className="flex items-center gap-4">
                  <TransitionLink
                    href={JOIN_LINK.href}
                    onClick={closeMenu}
                    className="rounded-full bg-primary px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-primary-foreground"
                  >
                    {JOIN_LINK.name}
                  </TransitionLink>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
