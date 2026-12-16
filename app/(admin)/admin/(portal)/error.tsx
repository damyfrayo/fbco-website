"use client";

import { useEffect } from "react";
import { Card, buttonClass } from "@/components/admin/ui";

/** Friendly error screen for admin pages (instead of a blank "Application error"). */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Card className="mx-auto mt-10 max-w-lg space-y-4 text-center">
      <h1 className="text-xl font-semibold">This page couldn&apos;t load</h1>
      <p className="text-sm text-muted-foreground">
        Something went wrong talking to the database. Please try again. If it keeps happening, the database may need updating: run{" "}
        <code className="rounded bg-secondary px-1.5 py-0.5 text-xs">npm run db:migrate</code> with the production DATABASE_URL.
      </p>
      {error.digest && <p className="text-xs text-muted-foreground">Error reference: {error.digest}</p>}
      <button onClick={reset} className={buttonClass("primary")}>
        Try again
      </button>
    </Card>
  );
}
