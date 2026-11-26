import { RequestStatus, ResourceStatus } from "@prisma/client";
import { ClustersDashboardClient } from "@/components/dashboard/ClusterList";
import { CLUSTER_RADIUS_KM, clusterRescueRequests } from "@/lib/clustering";
import { prisma } from "@/lib/prisma";
import { recommendResourcesForCluster } from "@/lib/recommend";

export const dynamic = "force-dynamic";

export default async function DashboardClustersPage() {
  const [activeRequests, availableResources] = await Promise.all([
    prisma.rescueRequest.findMany({
      where: {
        status: { in: [RequestStatus.PENDING, RequestStatus.ASSIGNED] },
      },
      select: {
        id: true,
        lat: true,
        lng: true,
        address: true,
        peopleCount: true,
        urgency: true,
        status: true,
        emergencyType: true,
      },
    }),
    prisma.resource.findMany({
      where: { status: ResourceStatus.AVAILABLE },
      orderBy: { name: "asc" },
    }),
  ]);

  const clusters = clusterRescueRequests(activeRequests).map((cluster) => ({
    ...cluster,
    recommendation: recommendResourcesForCluster(cluster, availableResources),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Demand Clusters &amp; Resource Optimization
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Active PENDING &amp; ASSIGNED requests grouped within a{" "}
          <strong>{CLUSTER_RADIUS_KM} km</strong> Haversine radius, ranked by weighted priority score.
        </p>
      </div>

      <ClustersDashboardClient
        clusters={clusters}
        availableResources={availableResources}
      />
    </div>
  );
}
