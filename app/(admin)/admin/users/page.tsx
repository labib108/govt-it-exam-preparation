import { pageUsers, USER_LIST } from "@/modules/identity";
import { PageHeader } from "@/shared/ui/page-header";
import { parseListParams } from "@/shared/utils/list-params";
import { UsersTable } from "./_components/users-table";

export const metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = parseListParams(await searchParams, USER_LIST);
  const { rows, total, page } = await pageUsers(params);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Users" description="Read-only list. Roles and plans are changed in the database, not here." />
      <UsersTable rows={rows} total={total} page={page} params={params} />
    </div>
  );
}
