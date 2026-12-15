import { connection } from "next/server";
import { Suspense } from "react";
import { requireUser } from "@/modules/identity";
import { Skeleton } from "@/shared/ui/skeleton";

// Reads the session (runtime data), so it renders under Suspense.
async function UserGate({ children }: { children: React.ReactNode }) {
  await connection();
  await requireUser();
  return children;
}

// The exam screen brings its own ExamLayout (header, timer, palette), so this only guards access.
export default function ExamRouteLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Skeleton className="m-6 h-64" />}>
      <UserGate>{children}</UserGate>
    </Suspense>
  );
}
