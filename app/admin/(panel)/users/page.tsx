import Link from "next/link";
import { Search, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listAllUsers, listSchools } from "@/lib/queries";
import { Badge, EmptyState, Input, PageHeader, formatDateTime } from "@/components/ui";
import { AdminUserActions } from "@/components/admin-user-actions";
import { AdminUserCreate } from "@/components/admin-user-create";

export const dynamic = "force-dynamic";
export const metadata = { title: "Users & sessions" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await requireAdmin();
  const params = await searchParams;
  const [users, schools] = await Promise.all([listAllUsers(params.q), listSchools()]);
  const schoolOpts = schools.map((s) => ({ id: s.id, name: s.name }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Access control"
        title="Users & active sessions"
        description="Create, edit, disable, force-logout, or delete any user account."
      />
      <AdminUserCreate schools={schoolOpts} />

      <form className="card-base flex flex-wrap items-end gap-3 p-4" action="/admin/users">
        <div className="min-w-[220px] flex-1">
          <label className="label-base" htmlFor="user-search">Search users</label>
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input id="user-search" name="q" defaultValue={params.q ?? ""} placeholder="Email, name, or school" className="pl-9" />
          </div>
        </div>
        <button type="submit" className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Search
        </button>
      </form>

      <div className="card-base overflow-hidden">
        {users.length === 0 ? (
          <EmptyState icon={<Users size={20} />} title="No users found" description="Users will appear here as soon as they register." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-[13px]">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11.5px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">User</th>
                  <th className="px-3 py-2.5 font-medium">Role & School</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Sessions</th>
                  <th className="px-3 py-2.5 font-medium">Last login</th>
                  <th className="px-3 py-2.5 font-medium">Joined</th>
                  <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-slate-900">{u.full_name || "—"}</p>
                      <p className="text-[11.5px] text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge tone={u.role === "super_admin" ? "purple" : "blue"}>
                        {u.role === "super_admin" ? "Super admin" : "School"}
                      </Badge>
                      {u.school_id && u.school_name ? (
                        <Link href={`/admin/schools/${u.school_id}`} className="mt-1 block text-[11.5px] text-royal-700 hover:underline">
                          {u.school_name}
                        </Link>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge tone={u.status === "active" ? "green" : "red"}>{u.status}</Badge>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{u.active_sessions}</td>
                    <td className="px-3 py-2.5 text-slate-500">{formatDateTime(u.last_login_at)}</td>
                    <td className="px-3 py-2.5 text-slate-500">{formatDateTime(u.created_at)}</td>
                    <td className="px-4 py-2.5">
                      <AdminUserActions
                        userId={u.id}
                        email={u.email}
                        fullName={u.full_name}
                        role={u.role}
                        schoolId={u.school_id}
                        schools={schoolOpts}
                        status={u.status}
                        isSelf={u.id === session.user.id}
                        activeSessions={u.active_sessions}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
