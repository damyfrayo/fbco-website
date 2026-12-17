import { redirect } from "next/navigation";
import { isDbConfigured } from "@/db";
import { getCurrentAdmin } from "@/lib/auth";
import { setupEnabled } from "@/lib/setup";
import { AuthShell } from "@/components/admin/auth-shell";
import { SetupForm } from "@/components/admin/setup-form";

export const metadata = { title: "Set up", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/**
 * First-run setup: creates the database tables and the first admin account.
 * Only works when SETUP_TOKEN is set in the environment, and refuses once an admin exists.
 */
export default async function SetupPage() {
  if (await getCurrentAdmin().catch(() => null)) redirect("/admin");

  if (!setupEnabled() || !isDbConfigured()) {
    return (
      <AuthShell title="Setup is off">
        <p className="text-center text-sm text-muted-foreground">
          {isDbConfigured()
            ? "Add a SETUP_TOKEN environment variable in Vercel, redeploy, then come back to this page."
            : "Connect a Neon database in Vercel first, then add a SETUP_TOKEN and redeploy."}
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Set up the website" subtitle="Creates the database tables and your admin account.">
      <SetupForm />
    </AuthShell>
  );
}
