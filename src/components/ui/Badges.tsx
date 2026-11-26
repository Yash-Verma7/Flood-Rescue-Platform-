import {
  EmergencyType,
  RequestStatus,
  ResourceStatus,
  ResourceType,
  Role,
  Urgency,
} from "@prisma/client";
import {
  EMERGENCY_LABELS,
  RESOURCE_STATUS_COLORS,
  RESOURCE_STATUS_LABELS,
  RESOURCE_TYPE_LABELS,
  ROLE_COLORS,
  ROLE_LABELS,
  STATUS_COLORS,
  STATUS_LABELS,
  URGENCY_COLORS,
  URGENCY_LABELS,
} from "@/lib/constants";

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_COLORS[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${URGENCY_COLORS[urgency]}`}
    >
      {URGENCY_LABELS[urgency]}
    </span>
  );
}

export function EmergencyBadge({ type }: { type: EmergencyType }) {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
      {EMERGENCY_LABELS[type]}
    </span>
  );
}

export function ResourceStatusBadge({ status }: { status: ResourceStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${RESOURCE_STATUS_COLORS[status]}`}
    >
      {RESOURCE_STATUS_LABELS[status]}
    </span>
  );
}

export function ResourceTypeBadge({ type }: { type: ResourceType }) {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
      {RESOURCE_TYPE_LABELS[type]}
    </span>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${ROLE_COLORS[role]}`}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}
