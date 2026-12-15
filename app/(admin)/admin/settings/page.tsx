import { getIdentity, ProfileForm } from "@/modules/identity";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const identity = await getIdentity();
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title="Settings" description="Update your name and password." />
      <ProfileForm name={identity?.name ?? ""} returnHref="/admin/settings" />
    </div>
  );
}
