import { requireAdmin } from "@/lib/auth";
import { getSetting } from "@/lib/settings";
import { Card, PageTitle } from "@/components/admin/ui";
import { ContactForm, GivingForm, PasswordForm } from "@/components/admin/settings-forms";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const admin = await requireAdmin();
  const [contact, giving] = await Promise.all([
    getSetting("contact"),
    admin.role === "admin" ? getSetting("giving") : Promise.resolve(null),
  ]);

  return (
    <>
      <PageTitle title="Settings" description="Website details and your account." />
      <div className="grid gap-6 xl:grid-cols-2">
        <ContactForm initial={contact} />
        {giving && <GivingForm initial={giving} />}
      </div>

      <Card className="mt-6 space-y-4">
        <h2 className="font-semibold">My password</h2>
        <PasswordForm />
      </Card>
    </>
  );
}
