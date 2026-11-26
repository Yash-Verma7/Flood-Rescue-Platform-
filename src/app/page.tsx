import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  LifeBuoy,
  MapPin,
  Radio,
  ShieldCheck,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getLiveStats() {
  try {
    const [totalRequests, rescuedCount, pendingCount, availableResources] =
      await Promise.all([
        prisma.rescueRequest.count(),
        prisma.rescueRequest.count({ where: { status: "RESCUED" } }),
        prisma.rescueRequest.count({ where: { status: "PENDING" } }),
        prisma.resource.count({ where: { status: "AVAILABLE" } }),
      ]);

    return {
      totalRequests,
      rescuedCount,
      pendingCount,
      availableResources,
    };
  } catch {
    return {
      totalRequests: 0,
      rescuedCount: 0,
      pendingCount: 0,
      availableResources: 0,
    };
  }
}

export default async function HomePage() {
  const stats = await getLiveStats();

  const statCards = [
    {
      label: "Total Rescue Requests",
      value: stats.totalRequests,
      icon: Activity,
      accent: "text-blue-600 bg-blue-50 border-blue-200",
    },
    {
      label: "Citizens Rescued",
      value: stats.rescuedCount,
      icon: CheckCircle2,
      accent: "text-emerald-600 bg-emerald-50 border-emerald-200",
    },
    {
      label: "Pending Requests",
      value: stats.pendingCount,
      icon: Clock,
      accent: "text-red-600 bg-red-50 border-red-200",
    },
    {
      label: "Available Resources",
      value: stats.availableResources,
      icon: LifeBuoy,
      accent: "text-indigo-600 bg-indigo-50 border-indigo-200",
    },
  ];

  const steps = [
    {
      step: "01",
      title: "Submit SOS with GPS Pin",
      description:
        "Affected citizens drop a pin on the map or use automatic browser geolocation with urgency, headcount, and emergency details.",
      icon: MapPin,
      color: "bg-red-50 text-red-600",
    },
    {
      step: "02",
      title: "Geospatial Demand Clustering",
      description:
        "FloodGuard groups nearby active requests within a 2 km radius using Haversine distance and scores priority by urgency and people affected.",
      icon: Radio,
      color: "bg-blue-50 text-blue-600",
    },
    {
      step: "03",
      title: "Smart Resource Matching",
      description:
        "Operators receive rule-based recommendations for boats, medical units, and rescue teams sorted by proximity from their base stations.",
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      step: "04",
      title: "Real-Time Tracking & Dispatch",
      description:
        "Teams are dispatched to individuals or entire clusters while citizens track live rescue progress from Pending to Rescued.",
      icon: ShieldCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.22),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(37,99,235,0.25),transparent_50%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/15 border border-red-400/30 text-red-200 text-xs font-semibold tracking-wide uppercase">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
              Emergency Flood Response &amp; Resource Optimization
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Coordinated Flood Rescue When Every Minute Counts
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed">
              FloodGuard connects stranded citizens with emergency command centers—clustering nearby SOS calls, prioritizing critical hotspots, and dispatching the nearest rescue units efficiently.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/request/new"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg shadow-red-900/30 transition-all"
              >
                Request Rescue Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/map"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold border border-white/20 backdrop-blur transition-all"
              >
                <MapPin className="w-4 h-4 text-blue-300" />
                View Live Demand Map
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-100 font-medium border border-blue-400/30 transition-all"
              >
                Operator / Citizen Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live SSR Stats Section */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center ${card.accent}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Workflow Architecture
          </span>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            How FloodGuard Optimizes Rescue Operations
          </h2>
          <p className="mt-3 text-slate-600">
            Built for rapid citizen reporting and data-driven operator dispatch during severe flooding events.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.color}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold text-slate-300">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p className="font-medium text-slate-700">
            FloodGuard &mdash; Flood Rescue Resource Optimization Platform (INT257)
          </p>
          <div className="flex items-center gap-4">
            <Link href="/map" className="hover:text-blue-600">
              Public Map
            </Link>
            <Link href="/register" className="hover:text-blue-600">
              Citizen Registration
            </Link>
            <Link href="/login" className="hover:text-blue-600">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
