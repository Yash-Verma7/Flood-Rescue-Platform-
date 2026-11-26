import { RequestStatus, ResourceStatus, Urgency } from "@prisma/client";
import Link from "next/link";
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Clock,
  LifeBuoy,
  Network,
  Truck,
} from "lucide-react";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { STATUS_LABELS, URGENCY_LABELS, URGENCY_MAP_HEX } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const STATUS_HEX: Record<RequestStatus, string> = {
  PENDING: "#dc2626",
  ASSIGNED: "#2563eb",
  IN_PROGRESS: "#4f46e5",
  RESCUED: "#16a34a",
  CANCELLED: "#64748b",
};

export default async function DashboardOverviewPage() {
  const [requests, availableResources] = await Promise.all([
    prisma.rescueRequest.findMany({
      select: {
        status: true,
        urgency: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.resource.count({
      where: { status: ResourceStatus.AVAILABLE },
    }),
  ]);

  const total = requests.length;
  const pending = requests.filter((r) => r.status === RequestStatus.PENDING).length;
  const inProgress = requests.filter(
    (r) =>
      r.status === RequestStatus.IN_PROGRESS || r.status === RequestStatus.ASSIGNED
  ).length;
  const rescued = requests.filter((r) => r.status === RequestStatus.RESCUED).length;
  const criticalCount = requests.filter(
    (r) =>
      r.urgency === Urgency.CRITICAL &&
      r.status !== RequestStatus.RESCUED &&
      r.status !== RequestStatus.CANCELLED
  ).length;

  const cards = [
    {
      label: "Total Requests",
      value: total,
      icon: Activity,
      style: "text-blue-600 bg-blue-50",
    },
    {
      label: "Pending",
      value: pending,
      icon: Clock,
      style: "text-red-600 bg-red-50",
    },
    {
      label: "Assigned / In Progress",
      value: inProgress,
      icon: Truck,
      style: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Rescued",
      value: rescued,
      icon: CheckCircle2,
      style: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Active Critical",
      value: criticalCount,
      icon: AlertOctagon,
      style: "text-orange-600 bg-orange-50",
    },
    {
      label: "Available Resources",
      value: availableResources,
      icon: LifeBuoy,
      style: "text-teal-600 bg-teal-50",
    },
  ];

  // Aggregate status counts
  const statusData = (Object.keys(STATUS_LABELS) as RequestStatus[]).map((st) => ({
    name: STATUS_LABELS[st],
    value: requests.filter((r) => r.status === st).length,
    color: STATUS_HEX[st],
  }));

  // Aggregate urgency counts
  const urgencyData = (Object.keys(URGENCY_LABELS) as Urgency[]).map((urg) => ({
    name: URGENCY_LABELS[urg],
    value: requests.filter((r) => r.urgency === urg).length,
    color: URGENCY_MAP_HEX[urg],
  }));

  // Aggregate requests per day
  const dailyMap = new Map<string, number>();
  for (const r of requests) {
    const key = r.createdAt.toISOString().slice(0, 10);
    dailyMap.set(key, (dailyMap.get(key) || 0) + 1);
  }
  const dailyData = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, requests: count }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Operations Overview
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time rescue demand metrics, urgency distribution, and fleet readiness.
          </p>
        </div>

        <Link
          href="/dashboard/clusters"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm self-start"
        >
          <Network className="w-4 h-4" />
          Open Cluster Optimizer
        </Link>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  {card.value}
                </p>
              </div>
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.style}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recharts Visualizations */}
      <DashboardCharts
        statusData={statusData}
        urgencyData={urgencyData}
        dailyData={dailyData}
      />
    </div>
  );
}
