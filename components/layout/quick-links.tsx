"use client";

import { ArrowUpRight, ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { TransitionLink } from "@/components/animations/page-transition";
import { useLenis } from "@/providers/smooth-scroll-provider";
import { QUICK_NAV } from "@/lib/site";

type Item = (typeof QUICK_NAV)[number];

/** On the home page, "/#section" links smooth-scroll instead of reloading the page. */
function useHashScroll() {
  const pathname = usePathname();
  const lenis = useLenis();
  return (href: string, e: React.MouseEvent) => {
    if (pathname === "/" && href.startsWith("/#")) {
      e.preventDefault();
      const el = document.querySelector(href.slice(1));
      if (!el) return;
      if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -80, force: true });
      else el.scrollIntoView({ behavior: "smooth" });
    }
  };
}

function QuickLink({ item, className, onNavigate, children }: { item: Item; className: string; onNavigate?: () => void; children: React.ReactNode }) {
  const hashScroll = useHashScroll();
  if ("external" in item && item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={className} onClick={onNavigate}>
        {children}
      </a>
    );
  }
  return (
    <TransitionLink
      href={item.href}
      className={className}
      onClick={(e) => {
        hashScroll(item.href, e);
        onNavigate?.();
      }}
    >
      {children}
    </TransitionLink>
  );
}

/** Desktop navbar dropdown. */
export function QuickLinksMenu() {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button className="group flex items-center gap-1.5 py-2 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase outline-none in-[.dark]:text-white/90 hover:text-foreground focus-visible:text-foreground data-[state=open]:text-foreground">
          Quick links
          <ChevronDown className="h-3.5 w-3.5 transition-transform group-data-[state=open]:rotate-180" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={14} className="z-120 grid w-[520px] grid-cols-2 gap-1 rounded-2xl border-border/60 bg-background/95 p-3 shadow-2xl backdrop-blur-xl">
        {QUICK_NAV.map((item) => (
          <DropdownMenuItem key={item.name} asChild className="cursor-pointer rounded-xl p-0 focus:bg-secondary">
            <QuickLink item={item} className="flex flex-col items-start gap-0.5 px-3 py-2.5">
              <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
                {item.name}
                {"external" in item && item.external && <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />}
              </span>
              <span className="text-xs text-muted-foreground">{item.note}</span>
            </QuickLink>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Mobile menu: compact pills under the main links. */
export function QuickLinksPills({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div>
      <p className="mb-3 text-xs font-bold tracking-[0.25em] text-muted-foreground uppercase">Quick links</p>
      <ul className="flex flex-wrap gap-2">
        {QUICK_NAV.map((item) => (
          <li key={item.name}>
            <QuickLink
              item={item}
              onNavigate={onNavigate}
              className="inline-flex items-center gap-1 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              {item.name}
              {"external" in item && item.external && <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />}
            </QuickLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
