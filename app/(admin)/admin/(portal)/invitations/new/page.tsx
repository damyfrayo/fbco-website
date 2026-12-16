import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { InvitationForm } from "@/components/admin/invitation-form";
import { PageTitle, buttonClass } from "@/components/admin/ui";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { getSetting } from "@/lib/settings";

export const metadata = { title: "New invitation" };

export default async function NewInvitationPage() {
  await requireAdmin();
  const db = await getDb();
  const [allCount] = await db.select({ value: count() }).from(schema.members);
  const [subscribedCount] = await db
    .select({ value: count() })
    .from(schema.members)
    .where(eq(schema.members.receiveUpdates, true));

  return (
    <>
      <PageTitle
        title="New invitation"
        description="Compose an email for FBC Ojodu members."
        actions={<Link href="/admin/invitations" className={buttonClass("secondary")}><ArrowLeft className="h-4 w-4" /> Back to messages</Link>}
      />
      <InvitationForm
        footer={await getSetting("contact")}
        initial={{ subject: "", body: "", audience: "subscribed_members" }}
        audienceCounts={{ all: allCount.value, subscribed: subscribedCount.value }}
      />
    </>
  );
}
