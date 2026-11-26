import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getAuthSession, isOperatorOrAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function csvEscape(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(req: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isOperatorOrAdmin(session.user.role)) {
    return NextResponse.json({ error: "Forbidden: Operator access required" }, { status: 403 });
  }

  const startDateParam = req.nextUrl.searchParams.get("startDate");
  const endDateParam = req.nextUrl.searchParams.get("endDate");

  const where: Prisma.RescueRequestWhereInput = {};
  if (startDateParam || endDateParam) {
    where.createdAt = {};
    if (startDateParam) {
      const start = new Date(startDateParam);
      if (!isNaN(start.getTime())) where.createdAt.gte = start;
    }
    if (endDateParam) {
      const end = new Date(endDateParam);
      if (!isNaN(end.getTime())) {
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }
  }

  const requests = await prisma.rescueRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      assignments: {
        include: { resource: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  const headers = [
    "Request ID",
    "Citizen Name",
    "Citizen Email",
    "Contact Phone",
    "Address",
    "Latitude",
    "Longitude",
    "Emergency Type",
    "People Count",
    "Urgency",
    "Status",
    "Assigned Resource",
    "Description",
    "Created At",
  ];

  const rows = requests.map((r) => [
    r.id,
    r.user.name,
    r.user.email,
    r.contactPhone,
    r.address,
    r.lat,
    r.lng,
    r.emergencyType,
    r.peopleCount,
    r.urgency,
    r.status,
    r.assignments[0]?.resource.name || "Unassigned",
    r.description,
    r.createdAt.toISOString(),
  ]);

  const csvContent = [
    headers.map(csvEscape).join(","),
    ...rows.map((row) => row.map(csvEscape).join(",")),
  ].join("\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="floodguard-requests-report.csv"',
    },
  });
}
