import {
  EmergencyType,
  RequestStatus,
  ResourceStatus,
  ResourceType,
  Role,
  Urgency,
} from "@prisma/client";

export const URGENCY_LABELS: Record<Urgency, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

export const URGENCY_COLORS: Record<Urgency, string> = {
  LOW: "bg-slate-100 text-slate-700 border-slate-300",
  MEDIUM: "bg-amber-100 text-amber-800 border-amber-300",
  HIGH: "bg-orange-100 text-orange-800 border-orange-300",
  CRITICAL: "bg-red-100 text-red-800 border-red-300",
};

export const URGENCY_MAP_HEX: Record<Urgency, string> = {
  LOW: "#64748b",
  MEDIUM: "#d97706",
  HIGH: "#ea580c",
  CRITICAL: "#dc2626",
};

export const STATUS_LABELS: Record<RequestStatus, string> = {
  PENDING: "Pending",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  RESCUED: "Rescued",
  CANCELLED: "Cancelled",
};

export const STATUS_COLORS: Record<RequestStatus, string> = {
  PENDING: "bg-red-50 text-red-700 border-red-200",
  ASSIGNED: "bg-blue-50 text-blue-700 border-blue-200",
  IN_PROGRESS: "bg-indigo-50 text-indigo-700 border-indigo-200",
  RESCUED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
};

export const EMERGENCY_LABELS: Record<EmergencyType, string> = {
  MEDICAL: "Medical Emergency",
  TRAPPED: "Trapped / Stranded",
  FOOD_WATER: "Food & Water",
  EVACUATION: "Evacuation Needed",
  OTHER: "Other",
};

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  BOAT: "Rescue Boat",
  RESCUE_TEAM: "Rescue Team",
  MEDICAL_UNIT: "Medical Unit",
  HELICOPTER: "Helicopter",
  FOOD_SUPPLY: "Food & Relief Supply",
};

export const RESOURCE_STATUS_LABELS: Record<ResourceStatus, string> = {
  AVAILABLE: "Available",
  DEPLOYED: "Deployed",
  MAINTENANCE: "Maintenance",
};

export const RESOURCE_STATUS_COLORS: Record<ResourceStatus, string> = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DEPLOYED: "bg-blue-50 text-blue-700 border-blue-200",
  MAINTENANCE: "bg-amber-50 text-amber-800 border-amber-200",
};

export const ROLE_LABELS: Record<Role, string> = {
  CITIZEN: "Citizen",
  OPERATOR: "Operator",
  ADMIN: "Admin",
};

export const ROLE_COLORS: Record<Role, string> = {
  CITIZEN: "bg-slate-100 text-slate-700 border-slate-300",
  OPERATOR: "bg-blue-100 text-blue-800 border-blue-300",
  ADMIN: "bg-purple-100 text-purple-800 border-purple-300",
};

export const DEFAULT_MAP_CENTER: [number, number] = [25.5941, 85.1376]; // Patna, Bihar
