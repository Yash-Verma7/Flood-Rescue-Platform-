import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Public-safe fields ONLY: no user name, phone, email, or userId
    const requests = await prisma.rescueRequest.findMany({
      where: {
        status: { not: "CANCELLED" },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        lat: true,
        lng: true,
        address: true,
        emergencyType: true,
        peopleCount: true,
        urgency: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("GET /api/requests error:", error);
    return NextResponse.json(
      { error: "Unable to load public rescue demand data." },
      { status: 500 }
    );
  }
}
