import { RequestStatus, ResourceStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { getAuthSession, isOperatorOrAdmin } from "@/lib/auth";
import { clusterRescueRequests } from "@/lib/clustering";
import { prisma } from "@/lib/prisma";
import { recommendResourcesForCluster } from "@/lib/recommend";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isOperatorOrAdmin(session.user.role)) {
    return NextResponse.json({ error: "Forbidden: Operator access required" }, { status: 403 });
  }

  try {
    const [activeRequests, availableResources] = await Promise.all([
      prisma.rescueRequest.findMany({
        where: {
          status: { in: [RequestStatus.PENDING, RequestStatus.ASSIGNED] },
        },
        select: {
          id: true,
          lat: true,
          lng: true,
          address: true,
          peopleCount: true,
          urgency: true,
          status: true,
          emergencyType: true,
        },
      }),
      prisma.resource.findMany({
        where: { status: ResourceStatus.AVAILABLE },
      }),
    ]);

    const clusters = clusterRescueRequests(activeRequests).map((cluster) => ({
      ...cluster,
      recommendation: recommendResourcesForCluster(cluster, availableResources),
    }));

    return NextResponse.json({ clusters });
  } catch (error) {
    console.error("GET /api/clusters error:", error);
    return NextResponse.json(
      { error: "Failed to compute clusters" },
      { status: 500 }
    );
  }
}
