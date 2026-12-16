import Image from "next/image";
import Link from "next/link";

/** Centered card used by the sign-in and invite pages. */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-secondary/40 p-4">
      <div className="w-full max-w-sm md:max-w-xl rounded-2xl border border-border bg-card p-6 sm:p-8">
        <Image
          src="/logo.png"
          alt="FBC Ojodu logo"
          width={56}
          height={56}
          className="mx-auto"
        />
        <h1 className="mt-4 text-center text-xl font-semibold">{title}</h1>
        {subtitle && (
          <p className="mt-1 mb-6 text-center text-sm text-muted-foreground">
            {subtitle}
          </p>
        )}
        {children}
        <Link
          href="/"
          className="mt-6 block text-center text-xs text-muted-foreground hover:text-foreground"
        >
          Back to the website
        </Link>
      </div>
    </main>
  );
}
