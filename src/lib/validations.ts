import {
  EmergencyType,
  RequestStatus,
  ResourceStatus,
  ResourceType,
  Role,
  Urgency,
} from "@prisma/client";
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 digits")
    .max(20)
    .optional()
    .or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const createRescueRequestSchema = z.object({
  lat: z.coerce.number().min(-90, "Invalid latitude").max(90, "Invalid latitude"),
  lng: z.coerce.number().min(-180, "Invalid longitude").max(180, "Invalid longitude"),
  address: z.string().trim().min(3, "Please provide a location/landmark").max(200),
  emergencyType: z.nativeEnum(EmergencyType),
  peopleCount: z.coerce
    .number()
    .int()
    .min(1, "At least 1 person required")
    .max(500, "Maximum 500 people per request"),
  urgency: z.nativeEnum(Urgency),
  description: z.string().trim().min(5, "Please describe the situation").max(1000),
  contactPhone: z.string().trim().min(7, "Please enter a valid contact phone").max(20),
});

export const updateRequestStatusSchema = z.object({
  requestId: z.string().min(1),
  status: z.nativeEnum(RequestStatus),
});

export const assignResourceSchema = z.object({
  requestId: z.string().min(1),
  resourceId: z.string().min(1, "Please select a resource"),
  note: z.string().trim().max(300).optional(),
});

export const assignClusterResourceSchema = z.object({
  requestIds: z.array(z.string().min(1)).min(1, "No requests in cluster"),
  resourceId: z.string().min(1, "Please select a resource"),
  note: z.string().trim().max(300).optional(),
});

export const resourceSchema = z.object({
  name: z.string().trim().min(2, "Resource name is required").max(100),
  type: z.nativeEnum(ResourceType),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1").max(1000),
  status: z.nativeEnum(ResourceStatus),
  baseLat: z.coerce.number().min(-90).max(90),
  baseLng: z.coerce.number().min(-180).max(180),
});

export const updateResourceStatusSchema = z.object({
  resourceId: z.string().min(1),
  status: z.nativeEnum(ResourceStatus),
});

export const updateUserRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.nativeEnum(Role),
});
