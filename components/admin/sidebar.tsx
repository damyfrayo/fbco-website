"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Images,
  CalendarDays,
  ExternalLink,
  HandHeart,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/app/(admin)/admin/actions";

const ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/events", label: "Events", icon: CalendarDays },
  { href: "/admin/images", label: "Site photos", icon: Images },
  { href: "/admin/prayer", label: "Prayer requests", icon: HandHeart },
  { href: "/admin/counseling", label: "Counseling", icon: HeartHandshake },
  { href: "/admin/invitations", label: "Invitations", icon: Mail },
  { href: "/admin/team", label: "Team", icon: UserPlus, adminOnly: true },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

function navFor(role: string) {
  return ITEMS.filter((i) => !("adminOnly" in i) || role === "admin");
}

function useActive() {
  const pathname = usePathname();
  return (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);
}

export function AdminSidebar({
  admin,
}: {
  admin: { name: string; email: string; role: string };
}) {
  const isActive = useActive();
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-card p-4 lg:flex">
      <div className="mb-8 flex items-center gap-3 px-2">
        <Image src="/logo.png" alt="" width={36} height={36} />
        <div className="leading-tight">
          <p className="text-sm font-semibold">FBC Ojodu</p>
          <p className="text-xs text-muted-foreground">Admin portal</p>
        </div>
      </div>
      <nav className="flex flex-col gap-3">
        {navFor(admin.role).map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              isActive(href)
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto space-y-1 border-t border-border pt-4">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <ExternalLink className="h-4 w-4" /> View website
        </a>
        <div className="px-3 py-2">
          <p className="truncate text-sm font-medium">{admin.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {admin.email}
          </p>
        </div>
        <form action={signOut}>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}

/** Phones and tablets: compact top bar with scrollable tabs. */
export function AdminTopBar({ role }: { role: string }) {
  const isActive = useActive();
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card lg:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <Image src="/logo.png" alt="" width={28} height={28} />
          <span className="text-sm font-semibold">FBC Ojodu Admin</span>
        </div>
        <div className="flex items-center gap-1">
          <form action={signOut}>
            <button className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:bg-secondary">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </form>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-2">
        {navFor(role).map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
              isActive(href)
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground",
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
