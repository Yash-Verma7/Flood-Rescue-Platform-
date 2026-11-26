"use server";

import { RequestStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { getAuthSession, isOperatorOrAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createRescueRequestSchema,
  updateRequestStatusSchema,
} from "@/lib/validations";

export interface ActionResult<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
}

export async function createRescueRequest(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return { success: false, error: "You must be signed in to submit a rescue request." };
  }

  const parsed = createRescueRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid request details.",
    };
  }

  try {
    const created = await prisma.rescueRequest.create({
      data: {
        userId: session.user.id,
        lat: parsed.data.lat,
        lng: parsed.data.lng,
        address: parsed.data.address,
        emergencyType: parsed.data.emergencyType,
        peopleCount: parsed.data.peopleCount,
        urgency: parsed.data.urgency,
        description: parsed.data.description,
        contactPhone: parsed.data.contactPhone,
        status: RequestStatus.PENDING,
      },
      select: { id: true },
    });

    revalidatePath("/");
    revalidatePath("/map");
    revalidatePath("/my-requests");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/requests");
    revalidatePath("/dashboard/clusters");

    return { success: true, data: { id: created.id } };
  } catch (error) {
    console.error("createRescueRequest error:", error);
    return { success: false, error: "Unable to submit request. Please try again." };
  }
}

export async function cancelMyRequest(requestId: string): Promise<ActionResult> {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  if (!requestId) {
    return { success: false, error: "Invalid request ID." };
  }

  try {
    const existing = await prisma.rescueRequest.findUnique({
      where: { id: requestId },
      select: { id: true, userId: true, status: true },
    });

    if (!existing) {
      return { success: false, error: "Rescue request not found." };
    }

    // Citizens can only modify their own requests
    if (existing.userId !== session.user.id) {
      return { success: false, error: "You can only cancel your own rescue requests." };
    }

    if (existing.status !== RequestStatus.PENDING) {
      return {
        success: false,
        error: "Only pending requests can be cancelled.",
      };
    }

    await prisma.rescueRequest.update({
      where: { id: requestId },
      data: { status: RequestStatus.CANCELLED },
    });

    revalidatePath("/");
    revalidatePath("/map");
    revalidatePath("/my-requests");
    revalidatePath(`/my-requests/${requestId}`);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/requests");
    revalidatePath("/dashboard/clusters");

    return { success: true };
  } catch (error) {
    console.error("cancelMyRequest error:", error);
    return { success: false, error: "Failed to cancel request." };
  }
}

/**
 * Helper to release resources linked to a request if they have no other active requests
 */
export async function releaseUnusedResourcesForRequest(requestId: string) {
  const assignments = await prisma.assignment.findMany({
    where: { requestId },
    select: { resourceId: true },
  });

  const resourceIds = Array.from(new Set(assignments.map((a) => a.resourceId)));

  for (const resourceId of resourceIds) {
    const activeCount = await prisma.assignment.count({
      where: {
        resourceId,
        request: {
          status: {
            in: [RequestStatus.ASSIGNED, RequestStatus.IN_PROGRESS],
          },
        },
      },
    });

    if (activeCount === 0) {
      await prisma.resource.updateMany({
        where: {
          id: resourceId,
          status: "DEPLOYED",
        },
        data: { status: "AVAILABLE" },
      });
    }
  }
}

export async function updateRequestStatus(input: unknown): Promise<ActionResult> {
  const session = await getAuthSession();
  if (!session?.user?.id || !isOperatorOrAdmin(session.user.role)) {
    return { success: false, error: "Operator or Admin access required." };
  }

  const parsed = updateRequestStatusSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid status update.",
    };
  }

  const { requestId, status } = parsed.data;

  try {
    const existing = await prisma.rescueRequest.findUnique({
      where: { id: requestId },
      select: { id: true },
    });

    if (!existing) {
      return { success: false, error: "Rescue request not found." };
    }

    await prisma.rescueRequest.update({
      where: { id: requestId },
      data: { status },
    });

    // Business Rule: When marked RESCUED/CANCELLED and resource has no other active requests -> AVAILABLE
    if (status === RequestStatus.RESCUED || status === RequestStatus.CANCELLED) {
      await releaseUnusedResourcesForRequest(requestId);
    }

    revalidatePath("/");
    revalidatePath("/map");
    revalidatePath("/my-requests");
    revalidatePath(`/my-requests/${requestId}`);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/requests");
    revalidatePath(`/dashboard/requests/${requestId}`);
    revalidatePath("/dashboard/clusters");
    revalidatePath("/dashboard/resources");

    return { success: true };
  } catch (error) {
    console.error("updateRequestStatus error:", error);
    return { success: false, error: "Unable to update request status." };
  }
}
