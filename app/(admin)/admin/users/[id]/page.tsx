import { notFound } from "next/navigation";
import { getUserRow } from "@/modules/identity";
import { Badge } from "@/shared/ui/badge";
import { FormSection } from "@/shared/ui/form-section";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "User" };

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUserRow(id);
  if (!user) notFound();
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title={user.name || "No name"} description="Read-only. Roles and plans are not editable from the admin area." />
      <FormSection title="Account">
        <dl className="grid grid-cols-[8rem_1fr] gap-y-3">
          <dt className="text-muted-foreground">Role</dt>
          <dd>
            <Badge variant="outline">{user.role}</Badge>
          </dd>
          <dt className="text-muted-foreground">Plan</dt>
          <dd>
            <Badge variant="outline">{user.plan}</Badge>
          </dd>
          <dt className="text-muted-foreground">Joined</dt>
          <dd>{user.created_at.slice(0, 10)}</dd>
        </dl>
      </FormSection>
    </div>
  );
}
