import { EmergencyType, Prisma, RequestStatus, Urgency } from "@prisma/client";
import Link from "next/link";
import { Download, Filter } from "lucide-react";
import { EMERGENCY_LABELS, STATUS_LABELS, URGENCY_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardReportsPage({
  searchParams,
}: {
  searchParams: { startDate?: string; endDate?: string };
}) {
  const startDate = searchParams.startDate || "";
  const endDate = searchParams.endDate || "";

  const where: Prisma.RescueRequestWhereInput = {};
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) {
      const start = new Date(startDate);
      if (!isNaN(start.getTime())) where.createdAt.gte = start;
    }
    if (endDate) {
      const end = new Date(endDate);
      if (!isNaN(end.getTime())) {
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }
  }

  const requests = await prisma.rescueRequest.findMany({
    where,
    select: {
      status: true,
      urgency: true,
      emergencyType: true,
      peopleCount: true,
    },
  });

  const totalRequests = requests.length;
  const totalPeople = requests.reduce((acc, r) => acc + r.peopleCount, 0);
  const rescuedPeople = requests
    .filter((r) => r.status === RequestStatus.RESCUED)
    .reduce((acc, r) => acc + r.peopleCount, 0);

  const exportParams = new URLSearchParams();
  if (startDate) exportParams.set("startDate", startDate);
  if (endDate) exportParams.set("endDate", endDate);
  const exportHref = `/api/reports/export${
    exportParams.toString() ? `?${exportParams.toString()}` : ""
  }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Operations Reports &amp; CSV Export
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Filter rescue operations by date range and download CSV audit logs.
          </p>
        </div>

        <a
          href={exportHref}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm self-start"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </a>
      </div>

      {/* Date Range Filter */}
      <form
        method="GET"
        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-end gap-4"
      >
        <div className="flex-1">
          <label htmlFor="startDate" className="block text-xs font-semibold text-slate-600 mb-1">
            Start Date
          </label>
          <input
            id="startDate"
            name="startDate"
            type="date"
            defaultValue={startDate}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex-1">
          <label htmlFor="endDate" className="block text-xs font-semibold text-slate-600 mb-1">
            End Date
          </label>
          <input
            id="endDate"
            name="endDate"
            type="date"
            defaultValue={endDate}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            <Filter className="w-4 h-4" />
            Apply Range
          </button>
          {(startDate || endDate) && (
            <Link
              href="/dashboard/reports"
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      {/* Summary Totals */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Requests in Range
          </p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">
            {totalRequests}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Total People Affected
          </p>
          <p className="text-3xl font-extrabold text-blue-600 mt-1">
            {totalPeople}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">
            People Rescued
          </p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">
            {rescuedPeople}
          </p>
        </div>
      </div>

      {/* Breakdown Tables */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 mb-3">By Status</h2>
          <dl className="space-y-2 text-sm">
            {(Object.keys(STATUS_LABELS) as RequestStatus[]).map((st) => (
              <div key={st} className="flex justify-between">
                <dt className="text-slate-600">{STATUS_LABELS[st]}</dt>
                <dd className="font-bold text-slate-900">
                  {requests.filter((r) => r.status === st).length}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 mb-3">By Urgency</h2>
          <dl className="space-y-2 text-sm">
            {(Object.keys(URGENCY_LABELS) as Urgency[]).map((urg) => (
              <div key={urg} className="flex justify-between">
                <dt className="text-slate-600">{URGENCY_LABELS[urg]}</dt>
                <dd className="font-bold text-slate-900">
                  {requests.filter((r) => r.urgency === urg).length}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 mb-3">
            By Emergency Type
          </h2>
          <dl className="space-y-2 text-sm">
            {(Object.keys(EMERGENCY_LABELS) as EmergencyType[]).map((tp) => (
              <div key={tp} className="flex justify-between">
                <dt className="text-slate-600">{EMERGENCY_LABELS[tp]}</dt>
                <dd className="font-bold text-slate-900">
                  {requests.filter((r) => r.emergencyType === tp).length}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
