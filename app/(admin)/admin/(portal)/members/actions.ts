"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { memberRegistrationSchema } from "@/lib/validators";

export type AddMemberState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

function formString(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function addMember(
  _previous: AddMemberState,
  formData: FormData,
): Promise<AddMemberState> {
  await requireAdmin();
  const parsed = memberRegistrationSchema.safeParse({
    firstName: formString(formData, "firstName"),
    lastName: formString(formData, "lastName"),
    email: formString(formData, "email"),
    phone: formString(formData, "phone"),
    city: formString(formData, "city"),
    isFirstTimeVisitor: formData.get("isFirstTimeVisitor") === "on",
    receiveUpdates: formData.get("receiveUpdates") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] ??= issue.message;
    }
    return { error: "Please check the highlighted fields.", fieldErrors };
  }

  const db = await getDb();
  const inserted = await db
    .insert(schema.members)
    .values(parsed.data)
    .onConflictDoNothing({ target: schema.members.email })
    .returning({ id: schema.members.id });

  if (inserted.length === 0) {
    return {
      error: "A member with this email is already registered.",
      fieldErrors: { email: "This email address is already in use." },
    };
  }

  revalidatePath("/admin/members");
  redirect("/admin/members?created=1");
}

export async function deleteMember(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const db = await getDb();
  await db.delete(schema.members).where(eq(schema.members.id, id));
  revalidatePath("/admin/members");
}
