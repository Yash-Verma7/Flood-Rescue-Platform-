import { redirect } from "next/navigation";
import { UsersManager } from "@/components/dashboard/UsersManager";
import { getAuthSession, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard/users");
  }
  if (!isAdmin(session.user.role)) {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
      _count: { select: { requests: true } },
    },
  });

  const serialized = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
    requestCount: u._count.requests,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">User &amp; Role Management</h1>
        <p className="text-sm text-slate-600 mt-1">
          Admin-only view to promote citizens to operators or manage system access.
        </p>
      </div>

      <UsersManager users={serialized} currentAdminId={session.user.id} />
    </div>
  );
}
