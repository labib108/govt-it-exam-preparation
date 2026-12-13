import { listUsers } from "@/modules/identity";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  const users = await listUsers();
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Users</h1>
      {users.length === 0 ? (
        <p className="text-muted">No users yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-control border border-border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">All users</caption>
            <thead className="bg-surface">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Name</th>
                <th scope="col" className="px-4 py-2 font-medium">Role</th>
                <th scope="col" className="px-4 py-2 font-medium">Plan</th>
                <th scope="col" className="px-4 py-2 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2">{u.name || <span className="text-muted">No name</span>}</td>
                  <td className="px-4 py-2">{u.role}</td>
                  <td className="px-4 py-2">{u.plan}</td>
                  <td className="px-4 py-2">{u.created_at.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
