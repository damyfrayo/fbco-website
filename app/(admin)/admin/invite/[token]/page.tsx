import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { findValidInvite } from "@/lib/invites";
import { AcceptInviteForm } from "@/components/admin/auth-forms";
import { AuthShell } from "@/components/admin/auth-shell";

export const metadata = { title: "Accept invitation", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AcceptInvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (await getCurrentAdmin()) redirect("/admin");
  const invite = await findValidInvite(token);

  if (!invite) {
    return (
      <AuthShell title="Invitation unavailable">
        <p className="text-center text-sm text-muted-foreground">
          This link is invalid, has expired or has already been used. Ask an admin at PCCG Indianapolis to send you a new invitation.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Join the admin team"
      subtitle={`You've been invited as ${invite.role === "admin" ? "an admin" : "an editor"}. Set up your account below.`}
    >
      <AcceptInviteForm token={token} email={invite.email} name={invite.name} />
    </AuthShell>
  );
}
