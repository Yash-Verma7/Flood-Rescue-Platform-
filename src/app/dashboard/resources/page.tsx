import { ResourcesManager } from "@/components/dashboard/ResourcesManager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardResourcesPage() {
  const resources = await prisma.resource.findMany({
    orderBy: { createdAt: "desc" },
  });

  const serialized = resources.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Rescue Resources &amp; Fleet Management
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Register boats, rescue teams, medical units, helicopters, and relief supplies with their base coordinates.
        </p>
      </div>

      <ResourcesManager resources={serialized} />
    </div>
  );
}
