import { EmergencyType, Prisma, RequestStatus, Urgency } from "@prisma/client";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { RequestsFilters } from "@/components/dashboard/RequestsFilters";
import { EmergencyBadge, StatusBadge, UrgencyBadge } from "@/components/ui/Badges";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

export default async function DashboardRequestsPage({
  searchParams,
}: {
  searchParams: {
    q?: string;
    status?: string;
    urgency?: string;
    type?: string;
    page?: string;
  };
}) {
  const q = searchParams.q?.trim() || "";
  const status = searchParams.status as RequestStatus | undefined;
  const urgency = searchParams.urgency as Urgency | undefined;
  const type = searchParams.type as EmergencyType | undefined;
  const currentPage = Math.max(1, Number(searchParams.page) || 1);

  const where: Prisma.RescueRequestWhereInput = {};

  if (status && Object.values(RequestStatus).includes(status)) {
    where.status = status;
  }
  if (urgency && Object.values(Urgency).includes(urgency)) {
    where.urgency = urgency;
  }
  if (type && Object.values(EmergencyType).includes(type)) {
    where.emergencyType = type;
  }
  if (q) {
    where.OR = [
      { address: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { contactPhone: { contains: q, mode: "insensitive" } },
      { user: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  const [requests, totalCount] = await Promise.all([
    prisma.rescueRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        user: { select: { name: true, email: true } },
        assignments: {
          include: { resource: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    prisma.rescueRequest.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function buildPageHref(page: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (urgency) params.set("urgency", urgency);
    if (type) params.set("type", type);
    params.set("page", String(page));
    return `/dashboard/requests?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Rescue Requests</h1>
        <p className="text-sm text-slate-600 mt-1">
          Search, filter, inspect, and dispatch rescue resources to citizen requests ({totalCount} matching).
        </p>
      </div>

      <RequestsFilters />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {requests.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No rescue requests match your current search or filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Citizen &amp; Location</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">People</th>
                  <th className="py-3.5 px-4">Urgency</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Resource</th>
                  <th className="py-3.5 px-4">Submitted</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900 truncate">
                        {req.user.name}
                      </p>
                      <p className="text-xs text-slate-600 truncate">{req.address}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <EmergencyBadge type={req.emergencyType} />
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {req.peopleCount}
                    </td>
                    <td className="py-3.5 px-4">
                      <UrgencyBadge urgency={req.urgency} />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {req.assignments[0]?.resource.name || (
                        <span className="text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/dashboard/requests/${req.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold"
                      >
                        Manage
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="border-t border-slate-200 px-4 py-3 flex items-center justify-between bg-slate-50/50 text-xs sm:text-sm">
            <span className="text-slate-600">
              Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
            </span>
            <div className="flex items-center gap-2">
              {currentPage > 1 ? (
                <Link
                  href={buildPageHref(currentPage - 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-medium"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-400 cursor-not-allowed">
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </span>
              )}

              {currentPage < totalPages ? (
                <Link
                  href={buildPageHref(currentPage + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-medium"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-400 cursor-not-allowed">
                  Next
                  <ChevronRight className="w-4 h-4" />
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
