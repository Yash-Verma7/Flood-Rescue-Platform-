"use client";

import { Urgency } from "@prisma/client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import type { PublicMapRequest } from "@/components/maps/PublicDemandMap";
import { STATUS_LABELS, URGENCY_LABELS, URGENCY_MAP_HEX } from "@/lib/constants";

const PublicDemandMap = dynamic(() => import("@/components/maps/PublicDemandMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[540px] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm text-slate-500">
      Loading live OpenStreetMap demand visualization...
    </div>
  ),
});

export default function PublicMapPage() {
  const [requests, setRequests] = useState<PublicMapRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [urgencyFilter, setUrgencyFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ACTIVE");

  async function loadRequests() {
    setLoading(true);
    try {
      const res = await fetch("/api/requests", { cache: "no-store" });
      const data = await res.json();
      setRequests(data.requests || []);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  const filtered = useMemo(() => {
    return requests.filter((r) => {
      if (urgencyFilter !== "ALL" && r.urgency !== urgencyFilter) return false;
      if (statusFilter === "ACTIVE") {
        return r.status === "PENDING" || r.status === "ASSIGNED" || r.status === "IN_PROGRESS";
      }
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      return true;
    });
  }, [requests, urgencyFilter, statusFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Live Flood Rescue Demand Map
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Public situational awareness map. Personal citizen details (names and phone numbers) are hidden for privacy.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRequests}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh Map
        </button>
      </div>

      {/* Filters & Legend */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            aria-label="Filter map by status"
          >
            <option value="ACTIVE">Active Requests Only</option>
            <option value="ALL">All Non-Cancelled</option>
            {Object.entries(STATUS_LABELS)
              .filter(([k]) => k !== "CANCELLED")
              .map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
          </select>

          <select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            aria-label="Filter map by urgency"
          >
            <option value="ALL">All Urgencies</option>
            {Object.entries(URGENCY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <span className="text-xs font-semibold text-slate-500">
            Showing {filtered.length} request pins
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700">
          {(["CRITICAL", "HIGH", "MEDIUM", "LOW"] as Urgency[]).map((u) => (
            <span key={u} className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full inline-block"
                style={{ backgroundColor: URGENCY_MAP_HEX[u] }}
              />
              {URGENCY_LABELS[u]}
            </span>
          ))}
        </div>
      </div>

      {filtered.length === 0 && !loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-600 flex flex-col items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-amber-500" />
          No rescue requests match the selected map filter.
        </div>
      ) : null}

      <PublicDemandMap requests={filtered} />
    </div>
  );
}
