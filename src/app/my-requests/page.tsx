import Link from "next/link";
import { redirect } from "next/navigation";
import { PlusCircle, MapPin, Users, ArrowRight, ClipboardList } from "lucide-react";
import { EmergencyBadge, StatusBadge, UrgencyBadge } from "@/components/ui/Badges";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MyRequestsPage() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/my-requests");
  }

  const requests = await prisma.rescueRequest.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      assignments: {
        include: {
          resource: { select: { name: true, type: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            My Rescue Requests
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track live dispatch status and resource assignments for your SOS reports.
          </p>
        </div>
        <Link
          href="/request/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          New Rescue Request
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm space-y-3">
          <div className="mx-auto w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">No rescue requests yet</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            If you or someone nearby needs flood rescue assistance, submit a location-pinned request right away.
          </p>
          <div className="pt-2">
            <Link
              href="/request/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
            >
              Submit Rescue Request
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const latestResource = req.assignments[0]?.resource;
            return (
              <Link
                key={req.id}
                href={`/my-requests/${req.id}`}
                className="block bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={req.status} />
                    <UrgencyBadge urgency={req.urgency} />
                    <EmergencyBadge type={req.emergencyType} />
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(req.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                      {req.address}
                    </p>
                    <p className="text-sm text-slate-600 line-clamp-2">
                      {req.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {req.peopleCount} {req.peopleCount === 1 ? "person" : "people"}
                      </span>
                      {latestResource && (
                        <span className="text-blue-700 font-medium">
                          Assigned: {latestResource.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 shrink-0">
                    View Details
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
