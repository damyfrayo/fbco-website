import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { dateToChurchLocal } from "@/lib/time";
import { PageTitle, buttonClass } from "@/components/admin/ui";
import { EventForm } from "@/components/admin/event-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteEvent } from "../actions";

export const metadata = { title: "Edit event" };

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  const e = await db.query.events.findFirst({ where: eq(schema.events.id, id) });
  if (!e) notFound();

  return (
    <>
      <PageTitle
        title="Edit event"
        description={e.isPublished ? `Live at /events/${e.slug}` : "Draft: not visible on the website"}
        actions={
          <>
            {e.isPublished && (
              <a href={`/events/${e.slug}`} target="_blank" rel="noreferrer" className={buttonClass("secondary")}>View on site</a>
            )}
            <form action={deleteEvent}>
              <input type="hidden" name="id" value={e.id} />
              <ConfirmButton message={`Delete "${e.title}"? This cannot be undone.`}>Delete</ConfirmButton>
            </form>
          </>
        }
      />
      <EventForm
        initial={{
          id: e.id,
          title: e.title,
          category: e.category ?? "",
          startsAt: dateToChurchLocal(e.startsAt),
          endsAt: e.endsAt ? dateToChurchLocal(e.endsAt) : "",
          location: e.location ?? "",
          imageUrl: e.imageUrl ?? "",
          description: e.description ?? "",
          isPublished: e.isPublished,
          isFeatured: e.isFeatured,
        }}
      />
    </>
  );
}
