import { connection } from "next/server";
import { Suspense } from "react";
import { getIdentity, logOut, requireAdmin } from "@/modules/identity";
import { TableSkeleton } from "@/shared/ui/data-table";
import { DashboardLayout, type MenuLink, type NavGroup } from "@/shared/ui/layouts/dashboard-layout";

const groups: NavGroup[] = [
  { label: "Overview", items: [{ href: "/admin", label: "Overview", icon: "overview" }] },
  {
    label: "Catalog",
    items: [
      { href: "/admin/subjects", label: "Subjects", icon: "subjects" },
      { href: "/admin/topics", label: "Topics", icon: "topics" },
      { href: "/admin/questions", label: "Questions", icon: "questions" },
    ],
  },
  {
    label: "Exams",
    items: [
      { href: "/admin/templates", label: "Exam templates", icon: "templates" },
      { href: "/admin/imports", label: "Imports", icon: "imports" },
    ],
  },
  {
    label: "Users",
    items: [
      { href: "/admin/users", label: "Users", icon: "users" },
      { href: "/admin/subscription", label: "Subscription", icon: "subscription" },
    ],
  },
  { label: "Content", items: [{ href: "/admin/notices", label: "Notices", icon: "notices" }] },
];

const menuLinks: MenuLink[] = [{ href: "/admin/settings", label: "Settings", icon: "settings" }];

// Reads the session (runtime data), so it renders under Suspense.
async function AdminGate({ children }: { children: React.ReactNode }) {
  await connection();
  await requireAdmin();
  return children;
}

// Shell needs the profile name for the user menu, so it reads the session too.
async function AdminShell({ children }: { children: React.ReactNode }) {
  await connection();
  const identity = await getIdentity();
  return (
    <DashboardLayout title="Admin" root="/admin" groups={groups} userLabel={identity?.name.trim() || "Admin"} userRole="Administrator" menuLinks={menuLinks} logoutAction={logOut}>
      <Suspense fallback={<TableSkeleton />}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </DashboardLayout>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    // The shell reads the URL (active link, breadcrumb) and the session, so it streams in under Suspense.
    <Suspense fallback={<TableSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
