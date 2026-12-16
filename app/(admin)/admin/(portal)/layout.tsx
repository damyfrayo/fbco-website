import { AdminSidebar, AdminTopBar } from "@/components/admin/sidebar";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="flex min-h-dvh bg-secondary/30">
      <AdminSidebar admin={admin} />
      <div className="min-w-0 flex-1">
        <AdminTopBar role={admin.role} />
        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
