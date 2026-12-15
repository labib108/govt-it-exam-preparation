import { connection } from "next/server";
import { Suspense } from "react";
import { getIdentity, logOut, requireUser } from "@/modules/identity";
import { TableSkeleton } from "@/shared/ui/data-table";
import { DashboardLayout, type NavGroup } from "@/shared/ui/layouts/dashboard-layout";

const groups: NavGroup[] = [
  {
    label: "Study",
    items: [
      { href: "/dashboard", label: "Overview", icon: "overview" },
      { href: "/dashboard/attempts", label: "My attempts", icon: "attempts" },
    ],
  },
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
    <DashboardLayout title="Dashboard" root="/dashboard" groups={groups} userLabel={identity?.name.trim() || "Student"} userRole="Student account" logoutAction={logOut}>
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
