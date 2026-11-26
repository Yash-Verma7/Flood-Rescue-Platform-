import { RequestStatus } from "@prisma/client";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  LifeBuoy,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import { CancelRequestButton } from "@/components/requests/CancelRequestButton";
import {
  EmergencyBadge,
  ResourceTypeBadge,
  StatusBadge,
  UrgencyBadge,
} from "@/components/ui/Badges";
import { getAuthSession, isOperatorOrAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const TIMELINE_STEPS: { status: RequestStatus; label: string; desc: string }[] = [
  { status: "PENDING", label: "Pending Review", desc: "SOS logged and awaiting dispatch" },
  { status: "ASSIGNED", label: "Resource Assigned", desc: "Rescue unit assigned to location" },
  { status: "IN_PROGRESS", label: "Rescue In Progress", desc: "Team en route / on-site" },
  { status: "RESCUED", label: "Rescued", desc: "Citizens evacuated safely" },
];

const ORDER: Record<RequestStatus, number> = {
  PENDING: 0,
  ASSIGNED: 1,
  IN_PROGRESS: 2,
  RESCUED: 3,
  CANCELLED: -1,
};

export default async function MyRequestDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/my-requests/${params.id}`);
  }

  const request = await prisma.rescueRequest.findUnique({
    where: { id: params.id },
    include: {
      assignments: {
        include: {
          resource: true,
          assignedBy: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!request) {
    notFound();
  }

  // Enforce ownership in server component (operators/admins can also view)
  if (
    request.userId !== session.user.id &&
    !isOperatorOrAdmin(session.user.role)
  ) {
    redirect("/my-requests");
  }

  const currentStepIndex = ORDER[request.status];
  const canCancel =
    request.userId === session.user.id && request.status === RequestStatus.PENDING;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/my-requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Requests
        </Link>
        {canCancel && <CancelRequestButton requestId={request.id} />}
      </div>

      {/* Main Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={request.status} />
            <UrgencyBadge urgency={request.urgency} />
            <EmergencyBadge type={request.emergencyType} />
          </div>
          <span className="text-xs text-slate-500">
            Submitted {new Date(request.createdAt).toLocaleString()}
          </span>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-start gap-2">
            <MapPin className="w-5 h-5 text-red-600 shrink-0 mt-1" />
            {request.address}
          </h1>
          <p className="text-xs text-slate-500 mt-1 ml-7">
            Coordinates: {request.lat.toFixed(5)}, {request.lng.toFixed(5)}
          </p>
        </div>

        <p className="text-slate-700 text-sm sm:text-base leading-relaxed bg-slate-50 rounded-xl p-4 border border-slate-100">
          {request.description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2.5 text-slate-700">
            <Users className="w-4 h-4 text-blue-600" />
            <span>
              <strong>{request.peopleCount}</strong>{" "}
              {request.peopleCount === 1 ? "person" : "people"} needing rescue
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-700">
            <Phone className="w-4 h-4 text-blue-600" />
            <span>Contact: {request.contactPhone}</span>
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Rescue Status Timeline</h2>
        {request.status === "CANCELLED" ? (
          <div className="rounded-xl bg-slate-100 border border-slate-200 p-4 text-sm text-slate-700">
            This rescue request was cancelled on{" "}
            {new Date(request.updatedAt).toLocaleString()}.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {TIMELINE_STEPS.map((step, idx) => {
              const completed = currentStepIndex >= idx;
              const current = currentStepIndex === idx;
              return (
                <div
                  key={step.status}
                  className={`rounded-xl border p-4 transition-colors ${
                    completed
                      ? "bg-blue-50/70 border-blue-200"
                      : "bg-slate-50 border-slate-200 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    {completed ? (
                      <CheckCircle2
                        className={`w-5 h-5 ${
                          current ? "text-blue-600" : "text-emerald-600"
                        }`}
                      />
                    ) : (
                      <Clock className="w-5 h-5 text-slate-400" />
                    )}
                    <span className="text-sm font-bold text-slate-900">
                      {step.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{step.desc}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Assigned Resources */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <LifeBuoy className="w-5 h-5 text-blue-600" />
          Assigned Rescue Resources
        </h2>
        {request.assignments.length === 0 ? (
          <p className="text-sm text-slate-500">
            No rescue resource has been assigned yet. Our dispatch team is reviewing nearby clusters.
          </p>
        ) : (
          <div className="space-y-3">
            {request.assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {assignment.resource.name}
                    </span>
                    <ResourceTypeBadge type={assignment.resource.type} />
                  </div>
                  <p className="text-xs text-slate-600">
                    Capacity: {assignment.resource.capacity} people &bull; Dispatched by{" "}
                    {assignment.assignedBy.name}
                  </p>
                  {assignment.note && (
                    <p className="text-xs text-slate-700 italic">
                      Note: &ldquo;{assignment.note}&rdquo;
                    </p>
                  )}
                </div>
                <span className="text-xs text-slate-500">
                  {new Date(assignment.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
