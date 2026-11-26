"use client";

import { Role } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { updateUserRole } from "@/actions/users";
import { useToast } from "@/components/providers/Providers";
import { RoleBadge } from "@/components/ui/Badges";
import { ROLE_LABELS } from "@/lib/constants";

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  createdAt: string;
  requestCount: number;
}

export function UsersManager({
  users,
  currentAdminId,
}: {
  users: AdminUserItem[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function handleRoleChange(userId: string, role: Role) {
    setUpdatingId(userId);
    const res = await updateUserRole({ userId, role });
    if (!res.success) {
      showToast(res.error || "Failed to update role.", "error");
    } else {
      showToast("User role updated!", "success");
      router.refresh();
    }
    setUpdatingId(null);
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-4">User</th>
              <th className="py-3.5 px-4">Phone</th>
              <th className="py-3.5 px-4">Requests</th>
              <th className="py-3.5 px-4">Current Role</th>
              <th className="py-3.5 px-4">Joined</th>
              <th className="py-3.5 px-4 text-right">Change Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => {
              const isSelf = u.id === currentAdminId;
              return (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900">
                      {u.name}{" "}
                      {isSelf && (
                        <span className="text-xs font-normal text-blue-600">(You)</span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600">
                    {u.phone || "—"}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-700">
                    {u.requestCount}
                  </td>
                  <td className="py-3.5 px-4">
                    <RoleBadge role={u.role} />
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-500">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <select
                      value={u.role}
                      disabled={isSelf || updatingId === u.id}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                      aria-label={`Change role for ${u.email}`}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white disabled:opacity-50"
                    >
                      {Object.entries(ROLE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
