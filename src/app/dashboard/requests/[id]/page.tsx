import { ResourceStatus } from "@prisma/client";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, LifeBuoy, Mail, MapPin, Phone, User, Users } from "lucide-react";
import { RequestActionPanel } from "@/components/dashboard/RequestActionPanel";
import {
  EmergencyBadge,
  ResourceStatusBadge,
  ResourceTypeBadge,
  StatusBadge,
  UrgencyBadge,
} from "@/components/ui/Badges";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardRequestDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [request, availableResources] = await Promise.all([
    prisma.rescueRequest.findUnique({
      where: { id: params.id },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        assignments: {
          include: {
            resource: true,
            assignedBy: { select: { name: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.resource.findMany({
      where: { status: ResourceStatus.AVAILABLE },
      orderBy: { name: "asc" },
      select: { id: true, name: true, type: true, capacity: true },
    }),
  ]);

  if (!request) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/dashboard/requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Requests
        </Link>
        <span className="text-xs text-slate-500">ID: {request.id}</span>
      </div>

      {/* Request Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={request.status} />
            <UrgencyBadge urgency={request.urgency} />
            <EmergencyBadge type={request.emergencyType} />
          </div>
          <span className="text-xs text-slate-500">
            Created: {new Date(request.createdAt).toLocaleString()}
          </span>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-start gap-2">
            <MapPin className="w-5 h-5 text-red-600 shrink-0 mt-1" />
            {request.address}
          </h1>
          <p className="text-xs text-slate-500 mt-1 ml-7">
            GPS: {request.lat.toFixed(5)}, {request.lng.toFixed(5)}
          </p>
        </div>

        <p className="text-slate-700 bg-slate-50 rounded-xl p-4 border border-slate-100 text-sm sm:text-base">
          {request.description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm pt-1">
          <div className="flex items-center gap-2 text-slate-700">
            <User className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="truncate">{request.user.name}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Mail className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="truncate">{request.user.email}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Phone className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{request.contactPhone}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Users className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              <strong>{request.peopleCount}</strong> people stranded
            </span>
          </div>
        </div>
      </div>

      {/* Operator Action Controls */}
      <RequestActionPanel
        requestId={request.id}
        currentStatus={request.status}
        availableResources={availableResources}
      />

      {/* Assignment History */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <LifeBuoy className="w-5 h-5 text-blue-600" />
          Assignment History
        </h2>
        {request.assignments.length === 0 ? (
          <p className="text-sm text-slate-500">
            No resources have been assigned to this request yet.
          </p>
        ) : (
          <div className="space-y-3">
            {request.assignments.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {a.resource.name}
                    </span>
                    <ResourceTypeBadge type={a.resource.type} />
                    <ResourceStatusBadge status={a.resource.status} />
                  </div>
                  <p className="text-xs text-slate-600">
                    Assigned by {a.assignedBy.name} ({a.assignedBy.email}) &bull; Capacity:{" "}
                    {a.resource.capacity}
                  </p>
                  {a.note && (
                    <p className="text-xs text-slate-700 italic">Note: {a.note}</p>
                  )}
                </div>
                <span className="text-xs text-slate-500">
                  {new Date(a.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
