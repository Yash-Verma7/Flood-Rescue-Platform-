"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, MapPin, Navigation, Send, Users } from "lucide-react";
import { assignResourceToCluster } from "@/actions/resources";
import { useToast } from "@/components/providers/Providers";
import { UrgencyBadge } from "@/components/ui/Badges";
import { RequestCluster } from "@/lib/clustering";
import { RESOURCE_TYPE_LABELS } from "@/lib/constants";
import {
  AvailableResource,
  ClusterRecommendation,
} from "@/lib/recommend";

const ClusterMap = dynamic(() => import("@/components/maps/ClusterMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[460px] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm text-slate-500">
      Loading cluster optimization map...
    </div>
  ),
});

export interface ClusterWithRecommendation extends RequestCluster {
  recommendation: ClusterRecommendation;
}

export function ClustersDashboardClient({
  clusters,
  availableResources,
}: {
  clusters: ClusterWithRecommendation[];
  availableResources: AvailableResource[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [selectedResourceByCluster, setSelectedResourceByCluster] = useState<
    Record<string, string>
  >({});
  const [assigningClusterId, setAssigningClusterId] = useState<string | null>(null);

  async function handleAssignCluster(cluster: ClusterWithRecommendation) {
    const defaultId =
      cluster.recommendation.nearestAvailable[0]?.id || availableResources[0]?.id || "";
    const resourceId = selectedResourceByCluster[cluster.id] || defaultId;

    if (!resourceId) {
      showToast("No available resource selected.", "error");
      return;
    }

    if (cluster.pendingRequestIds.length === 0) {
      showToast("All requests in this cluster are already assigned.", "info");
      return;
    }

    setAssigningClusterId(cluster.id);
    const res = await assignResourceToCluster({
      requestIds: cluster.pendingRequestIds,
      resourceId,
      note: `Cluster ${cluster.id} dispatch (Priority ${cluster.priorityScore})`,
    });

    if (!res.success) {
      showToast(res.error || "Failed to assign resource to cluster.", "error");
    } else {
      showToast(
        `Assigned resource to ${res.data?.count ?? cluster.pendingCount} pending requests in cluster!`,
        "success"
      );
      router.refresh();
    }
    setAssigningClusterId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-white rounded-xl border border-slate-200 px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-3 h-3 rounded-full bg-red-600 inline-block" />
          Cluster Zone (2 km radius)
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" />
          Available Resource Base
        </span>
        <span className="ml-auto font-semibold text-slate-700">
          {clusters.length} active {clusters.length === 1 ? "cluster" : "clusters"} &bull;{" "}
          {availableResources.length} available units
        </span>
      </div>

      <ClusterMap clusters={clusters} availableResources={availableResources} />

      {clusters.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No active (PENDING or ASSIGNED) rescue requests to cluster right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {clusters.map((cluster, idx) => {
            const defaultResourceId =
              cluster.recommendation.nearestAvailable[0]?.id ||
              availableResources[0]?.id ||
              "";
            const chosenResourceId =
              selectedResourceByCluster[cluster.id] || defaultResourceId;

            return (
              <div
                key={cluster.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-lg font-bold text-slate-900">
                        Cluster #{idx + 1}
                      </h2>
                      <UrgencyBadge urgency={cluster.maxUrgency} />
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        Priority Score: {cluster.priorityScore}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-500" />
                      Center: {cluster.centerLat.toFixed(4)}, {cluster.centerLng.toFixed(4)}
                    </p>
                  </div>

                  <div className="flex items-center gap-5 text-sm">
                    <div className="text-center">
                      <p className="text-xs text-slate-500">Requests</p>
                      <p className="font-bold text-slate-900">
                        {cluster.requestCount}{" "}
                        <span className="text-xs font-medium text-red-600">
                          ({cluster.pendingCount} pending)
                        </span>
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-slate-500">Total People</p>
                      <p className="font-bold text-slate-900 inline-flex items-center gap-1">
                        <Users className="w-4 h-4 text-blue-600" />
                        {cluster.totalPeople}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Rule-based Recommendations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Recommended Resource Mix
                    </p>
                    <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                      {cluster.recommendation.neededSummary.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-emerald-50/50 rounded-xl p-4 border border-emerald-100 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                      <Navigation className="w-3.5 h-3.5" />
                      Nearest Available Units (Haversine)
                    </p>
                    {cluster.recommendation.nearestAvailable.length === 0 ? (
                      <p className="text-xs text-amber-700">
                        No AVAILABLE resources currently in fleet.
                      </p>
                    ) : (
                      <ul className="space-y-1 text-xs text-slate-700">
                        {cluster.recommendation.nearestAvailable.map((unit) => (
                          <li key={unit.id} className="flex justify-between gap-2">
                            <span className="font-medium">
                              {unit.name} ({RESOURCE_TYPE_LABELS[unit.type]}, Cap:{" "}
                              {unit.capacity})
                            </span>
                            <span className="font-semibold text-emerald-700 shrink-0">
                              {unit.distanceKm} km away
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Assign Resource to Cluster */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  {cluster.pendingCount === 0 ? (
                    <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                      All requests in this cluster already have resources assigned.
                    </span>
                  ) : availableResources.length === 0 ? (
                    <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                      No available resources to dispatch. Free up or add resources first.
                    </span>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full">
                      <select
                        value={chosenResourceId}
                        onChange={(e) =>
                          setSelectedResourceByCluster((prev) => ({
                            ...prev,
                            [cluster.id]: e.target.value,
                          }))
                        }
                        aria-label={`Select resource for cluster ${idx + 1}`}
                        className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                      >
                        {availableResources.map((res) => {
                          const matched = cluster.recommendation.nearestAvailable.find(
                            (n) => n.id === res.id
                          );
                          return (
                            <option key={res.id} value={res.id}>
                              {res.name} ({RESOURCE_TYPE_LABELS[res.type]} &bull; Cap:{" "}
                              {res.capacity}
                              {matched ? ` • ${matched.distanceKm} km` : ""})
                            </option>
                          );
                        })}
                      </select>
                      <button
                        type="button"
                        disabled={assigningClusterId === cluster.id}
                        onClick={() => handleAssignCluster(cluster)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold shrink-0"
                      >
                        {assigningClusterId === cluster.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Assign resource to cluster ({cluster.pendingCount} pending)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
