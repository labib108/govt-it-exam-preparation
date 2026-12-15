import { connection } from "next/server";
import { Suspense } from "react";
import { AccountSummary, getIdentity, getOwnEmail, PasswordForm, ProfileForm } from "@/modules/identity";
import { TableSkeleton } from "@/shared/ui/data-table";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title="Settings" description="Manage your profile and keep your account secure." />
      <Suspense fallback={<TableSkeleton />}>
        <SettingsForms />
      </Suspense>
    </div>
  );
}

// Reads the session, so it renders at request time under Suspense.
async function SettingsForms() {
  await connection();
  const [identity, email] = await Promise.all([getIdentity(), getOwnEmail()]);
  const name = identity?.name.trim() ?? "";
  return (
    <>
      <AccountSummary name={name} email={email} roleLabel="Student" />
      <ProfileForm name={name} email={email} returnHref="/dashboard/settings" />
      <PasswordForm returnHref="/dashboard/settings" />
    </>
  );
}
