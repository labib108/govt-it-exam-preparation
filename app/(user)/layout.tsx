import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { logOut, requireUser } from "@/modules/identity";
import { SubmitButton } from "@/shared/ui/submit-button";

// Reads the session (runtime data), so it renders under Suspense.
async function UserGate({ children }: { children: React.ReactNode }) {
  await connection();
  await requireUser();
  return children;
}

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/dashboard" className="text-lg font-semibold">
            BB AD ICT Mock
          </Link>
          <form action={logOut}>
            <SubmitButton variant="secondary">Log out</SubmitButton>
          </form>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 py-8">
        <Suspense fallback={<p className="text-muted">Loading…</p>}>
          <UserGate>{children}</UserGate>
        </Suspense>
      </main>
    </>
  );
}
