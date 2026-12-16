import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { SignInForm } from "@/components/admin/auth-forms";
import { AuthShell } from "@/components/admin/auth-shell";

export const metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

/**
 * Sign-in only. There is no sign-up here: admin accounts are created
 * exclusively through invitations (Admin > Team, or `npm run admin:invite`).
 */
export default async function AdminLoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");
  return (
    <AuthShell title="Admin sign in" subtitle="PCCG Indianapolis">
      <SignInForm />
      <p className="mt-5 text-center text-xs text-muted-foreground">Access is by invitation only.</p>
    </AuthShell>
  );
}
