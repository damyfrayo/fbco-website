import { requireAdmin } from "@/lib/auth";
import { PageTitle } from "@/components/admin/ui";
import { EventForm } from "@/components/admin/event-form";

export const metadata = { title: "New event" };

export default async function NewEventPage() {
  await requireAdmin();
  return (
    <>
      <PageTitle title="New event" />
      <EventForm
        initial={{ title: "", category: "", startsAt: "", endsAt: "", location: "", imageUrl: "", description: "", isPublished: true, isFeatured: false }}
      />
    </>
  );
}
