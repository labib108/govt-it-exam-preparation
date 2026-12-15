import { connection } from "next/server";
import { Suspense } from "react";
import { getIdentity, logOut, requireUser } from "@/modules/identity";
import { TableSkeleton } from "@/shared/ui/data-table";
import { DashboardLayout, type MenuLink, type NavGroup } from "@/shared/ui/layouts/dashboard-layout";

const groups: NavGroup[] = [
  {
    label: "Study",
    items: [
      { href: "/dashboard", label: "Overview", icon: "overview" },
      {
        href: "/dashboard/exams",
        label: "Exam",
        icon: "exams",
        children: [
          { href: "/dashboard/exams/topics", label: "Topic wise" },
          { href: "/dashboard/exams/subjects", label: "Subject wise" },
          { href: "/dashboard/exams/question-bank", label: "Question bank" },
        ],
      },
      { href: "/dashboard/attempts", label: "My attempts", icon: "attempts" },
      { href: "/dashboard/packages", label: "Packages", icon: "packages" },
      { href: "/dashboard/learn", label: "Learn", icon: "learn" },
    ],
  },
];

const menuLinks: MenuLink[] = [
  { href: "/dashboard/performance", label: "Performance", icon: "performance" },
  { href: "/dashboard/referral", label: "Referral program", icon: "referral" },
  { href: "/dashboard/settings", label: "Settings", icon: "settings" },
];

// Reads the session (runtime data), so it renders under Suspense.
async function UserGate({ children }: { children: React.ReactNode }) {
  await connection();
  await requireUser();
  return children;
}

// Shell needs the profile name for the user menu, so it reads the session too.
async function PortalShell({ children }: { children: React.ReactNode }) {
  await connection();
  const identity = await getIdentity();
  return (
    <DashboardLayout title="Dashboard" root="/dashboard" groups={groups} userLabel={identity?.name.trim() || "Student"} userRole="Student account" menuLinks={menuLinks} logoutAction={logOut}>
      <Suspense fallback={<TableSkeleton />}>
        <UserGate>{children}</UserGate>
      </Suspense>
    </DashboardLayout>
  );
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    // The shell reads the URL (active link, breadcrumb) and the session, so it streams in under Suspense.
    <Suspense fallback={<TableSkeleton />}>
      <PortalShell>{children}</PortalShell>
    </Suspense>
  );
}
