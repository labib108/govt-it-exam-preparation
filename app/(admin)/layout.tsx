import { connection } from "next/server";
import { Suspense } from "react";
import { logOut, requireAdmin } from "@/modules/identity";
import { Sidebar } from "@/shared/ui/sidebar";
import { SubmitButton } from "@/shared/ui/submit-button";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/subjects", label: "Subjects and topics" },
  { href: "/admin/questions", label: "Questions" },
  { href: "/admin/templates", label: "Exam templates" },
  { href: "/admin/notices", label: "Notices" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/subscription", label: "Subscription" },
];

// Reads the session (runtime data), so it renders under Suspense.
async function AdminGate({ children }: { children: React.ReactNode }) {
  await connection();
  await requireAdmin();
  return children;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar title="Admin" items={items} />
      <div className="flex-1">
        <header className="flex justify-end border-b border-border px-4 py-3">
          <form action={logOut}>
            <SubmitButton variant="secondary">Log out</SubmitButton>
          </form>
        </header>
        <main id="main" className="px-4 py-8">
          <Suspense fallback={<p className="text-muted">Loading…</p>}>
            <AdminGate>{children}</AdminGate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
