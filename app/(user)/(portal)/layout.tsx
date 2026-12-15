import { connection } from "next/server";
import { Suspense } from "react";
import { logOut, requireUser } from "@/modules/identity";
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

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    // The shell reads the URL (active link, breadcrumb), so it streams in under Suspense too.
    <Suspense fallback={<TableSkeleton />}>
      <DashboardLayout title="Dashboard" root="/dashboard" groups={groups} userLabel="Student" userRole="Student account" logoutAction={logOut}>
        <Suspense fallback={<TableSkeleton />}>
          <UserGate>{children}</UserGate>
        </Suspense>
      </DashboardLayout>
    </Suspense>
  );
}
