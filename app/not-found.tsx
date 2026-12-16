import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground">404</p>
      <h1 className="font-display text-4xl md:text-6xl">
        Page not found
      </h1>
      <Link href="/" className="rounded-full bg-primary px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-primary-foreground">
        Back home
      </Link>
    </main>
  );
}
