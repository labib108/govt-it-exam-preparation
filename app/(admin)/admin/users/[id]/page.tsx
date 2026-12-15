import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getUserAuthInfo, getUserRow } from "@/modules/identity";
import { ChartsSection, getUserProgress, WeakTopics } from "@/modules/scoring";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { FormSection } from "@/shared/ui/form-section";
import { PageHeader } from "@/shared/ui/page-header";
import { StatCard } from "@/shared/ui/stat-card";
import { AttemptsHistory } from "./_components/attempts-history";

export const metadata = { title: "User details" };

const day = (iso: string | null | undefined) => (iso ? new Date(iso).toISOString().slice(0, 16).replace("T", " ") + " UTC" : "-");

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const user = await getUserRow(id);
  if (!user) notFound();
  const [auth, progress] = await Promise.all([getUserAuthInfo(id), getUserProgress(id)]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={user.name || "No name"}
        description="Read-only. Roles and plans are not editable from the admin area."
        action={
          <Button asChild variant="outline">
            <Link href="/admin/users">Back to users</Link>
          </Button>
        }
      />
      <FormSection title="Account">
        <dl className="grid grid-cols-[8rem_1fr] gap-y-3">
          <dt className="text-muted-foreground">Email</dt>
          <dd>{auth.email || "-"}</dd>
          <dt className="text-muted-foreground">Role</dt>
          <dd>
            <Badge variant="outline">{user.role}</Badge>
          </dd>
          <dt className="text-muted-foreground">Plan</dt>
          <dd>
            <Badge variant="outline">{user.plan}</Badge>
          </dd>
          <dt className="text-muted-foreground">Joined</dt>
          <dd>{day(user.created_at)}</dd>
          <dt className="text-muted-foreground">Last updated</dt>
          <dd>{day(user.updated_at)}</dd>
          <dt className="text-muted-foreground">Last sign-in</dt>
          <dd>{day(auth.lastSignInAt)}</dd>
          <dt className="text-muted-foreground">User ID</dt>
          <dd className="break-all text-sm">{user.id}</dd>
        </dl>
      </FormSection>
      <section aria-label="Overview" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Finished exams" value={progress.overview.count} />
        <StatCard label="Average score" value={progress.overview.average} />
        <StatCard label="Best score" value={progress.overview.best} />
        <StatCard label="Running now" value={progress.running} />
      </section>
      <ChartsSection title="Progress" dashboard={progress} now={new Date().toISOString()} />
      <AttemptsHistory attempts={progress.attempts} />
      <WeakTopics topics={progress.weakTopics} />
    </div>
  );
}
