import { requireAdmin } from "@/lib/auth";
import { getSetting } from "@/lib/settings";
import { PageTitle, buttonClass } from "@/components/admin/ui";
import { CounselingForm } from "@/components/admin/settings-forms";

export const metadata = { title: "Counseling" };

export default async function CounselingAdminPage() {
  await requireAdmin();
  const counseling = await getSetting("counseling");
  return (
    <>
      <PageTitle
        title="Counseling"
        description="Turn counseling sessions on or off and set when they happen."
        actions={<a href="/counseling" target="_blank" rel="noreferrer" className={buttonClass("secondary")}>View page</a>}
      />
      <CounselingForm initial={counseling} />
    </>
  );
}
