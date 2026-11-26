"use server";

import { RequestStatus, ResourceStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { ActionResult } from "@/actions/requests";
import { getAuthSession, isOperatorOrAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  assignClusterResourceSchema,
  assignResourceSchema,
  resourceSchema,
  updateResourceStatusSchema,
} from "@/lib/validations";

function revalidateAllOperationalPaths(requestId?: string) {
  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/my-requests");
  if (requestId) {
    revalidatePath(`/my-requests/${requestId}`);
    revalidatePath(`/dashboard/requests/${requestId}`);
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/requests");
  revalidatePath("/dashboard/clusters");
  revalidatePath("/dashboard/resources");
}

export async function createResource(input: unknown): Promise<ActionResult> {
  const session = await getAuthSession();
  if (!session?.user?.id || !isOperatorOrAdmin(session.user.role)) {
    return { success: false, error: "Operator or Admin access required." };
  }

  const parsed = resourceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid resource data.",
    };
  }

  try {
    await prisma.resource.create({
      data: parsed.data,
    });
    revalidateAllOperationalPaths();
    return { success: true };
  } catch (error) {
    console.error("createResource error:", error);
    return { success: false, error: "Failed to create resource." };
  }
}

export async function updateResource(
  resourceId: string,
  input: unknown
): Promise<ActionResult> {
  const session = await getAuthSession();
  if (!session?.user?.id || !isOperatorOrAdmin(session.user.role)) {
    return { success: false, error: "Operator or Admin access required." };
  }

  const parsed = resourceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid resource data.",
    };
  }

  try {
    await prisma.resource.update({
      where: { id: resourceId },
      data: parsed.data,
    });
    revalidateAllOperationalPaths();
    return { success: true };
  } catch (error) {
    console.error("updateResource error:", error);
    return { success: false, error: "Failed to update resource." };
  }
}

export async function updateResourceStatus(input: unknown): Promise<ActionResult> {
  const session = await getAuthSession();
  if (!session?.user?.id || !isOperatorOrAdmin(session.user.role)) {
    return { success: false, error: "Operator or Admin access required." };
  }

  const parsed = updateResourceStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid resource status." };
  }

  try {
    await prisma.resource.update({
      where: { id: parsed.data.resourceId },
      data: { status: parsed.data.status },
    });
    revalidateAllOperationalPaths();
    return { success: true };
  } catch (error) {
    console.error("updateResourceStatus error:", error);
    return { success: false, error: "Failed to update resource status." };
  }
}

export async function deleteResource(resourceId: string): Promise<ActionResult> {
  const session = await getAuthSession();
  if (!session?.user?.id || !isOperatorOrAdmin(session.user.role)) {
    return { success: false, error: "Operator or Admin access required." };
  }

  try {
    const activeAssignments = await prisma.assignment.count({
      where: {
        resourceId,
        request: {
          status: { in: [RequestStatus.ASSIGNED, RequestStatus.IN_PROGRESS] },
        },
      },
    });

    if (activeAssignments > 0) {
      return {
        success: false,
        error: "Cannot delete resource while it is assigned to active requests.",
      };
    }

    await prisma.resource.delete({ where: { id: resourceId } });
    revalidateAllOperationalPaths();
    return { success: true };
  } catch (error) {
    console.error("deleteResource error:", error);
    return { success: false, error: "Failed to delete resource." };
  }
}

export async function assignResourceToRequest(input: unknown): Promise<ActionResult> {
  const session = await getAuthSession();
  if (!session?.user?.id || !isOperatorOrAdmin(session.user.role)) {
    return { success: false, error: "Operator or Admin access required." };
  }

  const parsed = assignResourceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid assignment data.",
    };
  }

  const { requestId, resourceId, note } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const request = await tx.rescueRequest.findUnique({
        where: { id: requestId },
        select: { id: true, status: true },
      });

      if (!request) {
        return { success: false, error: "Rescue request not found." };
      }

      if (
        request.status === RequestStatus.RESCUED ||
        request.status === RequestStatus.CANCELLED
      ) {
        return {
          success: false,
          error: "Cannot assign a resource to a completed or cancelled request.",
        };
      }

      const resource = await tx.resource.findUnique({
        where: { id: resourceId },
        select: { id: true, status: true },
      });

      if (!resource) {
        return { success: false, error: "Selected resource not found." };
      }

      if (resource.status !== ResourceStatus.AVAILABLE) {
        return {
          success: false,
          error: "Selected resource is not currently AVAILABLE.",
        };
      }

      await tx.assignment.create({
        data: {
          requestId,
          resourceId,
          assignedById: session.user.id,
          note: note || null,
        },
      });

      // Business Rule: request.status = ASSIGNED, resource.status = DEPLOYED
      await tx.rescueRequest.update({
        where: { id: requestId },
        data: { status: RequestStatus.ASSIGNED },
      });

      await tx.resource.update({
        where: { id: resourceId },
        data: { status: ResourceStatus.DEPLOYED },
      });

      return { success: true };
    });

    if (result.success) {
      revalidateAllOperationalPaths(requestId);
    }

    return result;
  } catch (error) {
    console.error("assignResourceToRequest error:", error);
    return { success: false, error: "Failed to assign resource." };
  }
}

export async function assignResourceToCluster(input: unknown): Promise<ActionResult<{ count: number }>> {
  const session = await getAuthSession();
  if (!session?.user?.id || !isOperatorOrAdmin(session.user.role)) {
    return { success: false, error: "Operator or Admin access required." };
  }

  const parsed = assignClusterResourceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid cluster assignment input.",
    };
  }

  const { requestIds, resourceId, note } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const resource = await tx.resource.findUnique({
        where: { id: resourceId },
        select: { id: true, status: true },
      });

      if (!resource) {
        return { success: false, error: "Selected resource not found." };
      }

      if (resource.status !== ResourceStatus.AVAILABLE) {
        return {
          success: false,
          error: "Selected resource is not AVAILABLE.",
        };
      }

      const pendingRequests = await tx.rescueRequest.findMany({
        where: {
          id: { in: requestIds },
          status: RequestStatus.PENDING,
        },
        select: { id: true },
      });

      if (pendingRequests.length === 0) {
        return {
          success: false,
          error: "No PENDING requests remain in this cluster to assign.",
        };
      }

      await tx.assignment.createMany({
        data: pendingRequests.map((req) => ({
          requestId: req.id,
          resourceId,
          assignedById: session.user.id,
          note: note || "Assigned via cluster dispatch",
        })),
      });

      await tx.rescueRequest.updateMany({
        where: {
          id: { in: pendingRequests.map((r) => r.id) },
        },
        data: { status: RequestStatus.ASSIGNED },
      });

      await tx.resource.update({
        where: { id: resourceId },
        data: { status: ResourceStatus.DEPLOYED },
      });

      return { success: true, data: { count: pendingRequests.length } };
    });

    if (result.success) {
      revalidateAllOperationalPaths();
    }

    return result;
  } catch (error) {
    console.error("assignResourceToCluster error:", error);
    return { success: false, error: "Failed to assign resource to cluster." };
  }
}
