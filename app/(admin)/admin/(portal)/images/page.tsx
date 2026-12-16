import { desc } from "drizzle-orm";
import { PageTitle } from "@/components/admin/ui";
import { SitePhotos } from "@/components/admin/site-photos";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { IMAGE_SLOTS } from "@/lib/site-images";
import { getImageOverrides } from "@/lib/site-images-server";

export const metadata = { title: "Site photos" };
export const dynamic = "force-dynamic";

export default async function SitePhotosPage() {
  await requireAdmin();
  const db = await getDb();
  const [overrides, uploads] = await Promise.all([
    getImageOverrides(),
    db
      .select({ id: schema.uploads.id, width: schema.uploads.width, height: schema.uploads.height })
      .from(schema.uploads)
      .orderBy(desc(schema.uploads.createdAt))
      .limit(60),
  ]);

  // Every photo already on the site, so the admin can reuse one in another section.
  const library = Array.from(new Set(IMAGE_SLOTS.map((s) => s.default)));

  return (
    <>
      <PageTitle
        title="Site photos"
        description="Change the photo in any section of the website. Changes show on the site straight away."
      />
      <SitePhotos
        slots={IMAGE_SLOTS}
        overrides={overrides}
        library={library}
        uploads={uploads.map((u) => `/api/uploads/${u.id}`)}
      />
    </>
  );
}
