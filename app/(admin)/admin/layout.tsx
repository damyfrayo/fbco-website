import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | FBC Ojodu Admin" },
  robots: { index: false, follow: false },
};

/** Bare wrapper: the admin portal intentionally has no preloader, cursor,
 *  smooth-scroll or shader transitions. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-background text-foreground">{children}</div>;
}
