"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, Filter, X } from "lucide-react";
import { EMERGENCY_LABELS, STATUS_LABELS, URGENCY_LABELS } from "@/lib/constants";

export function RequestsFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [urgency, setUrgency] = useState(searchParams.get("urgency") || "");
  const [type, setType] = useState(searchParams.get("type") || "");

  function applyFilters(next?: {
    q?: string;
    status?: string;
    urgency?: string;
    type?: string;
  }) {
    const params = new URLSearchParams();
    const valQ = next?.q ?? q;
    const valStatus = next?.status ?? status;
    const valUrgency = next?.urgency ?? urgency;
    const valType = next?.type ?? type;

    if (valQ.trim()) params.set("q", valQ.trim());
    if (valStatus) params.set("status", valStatus);
    if (valUrgency) params.set("urgency", valUrgency);
    if (valType) params.set("type", valType);

    router.push(`/dashboard/requests?${params.toString()}`);
  }

  function clearFilters() {
    setQ("");
    setStatus("");
    setUrgency("");
    setType("");
    router.push("/dashboard/requests");
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        applyFilters();
      }}
      className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
    >
      <div className="relative lg:col-span-2">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search address, phone, description..."
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-blue-500 outline-none"
        />
      </div>

      <select
        value={status}
        onChange={(e) => {
          setStatus(e.target.value);
          applyFilters({ status: e.target.value });
        }}
        className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        aria-label="Filter by status"
      >
        <option value="">All Statuses</option>
        {Object.entries(STATUS_LABELS).map(([k, label]) => (
          <option key={k} value={k}>
            {label}
          </option>
        ))}
      </select>

      <select
        value={urgency}
        onChange={(e) => {
          setUrgency(e.target.value);
          applyFilters({ urgency: e.target.value });
        }}
        className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        aria-label="Filter by urgency"
      >
        <option value="">All Urgencies</option>
        {Object.entries(URGENCY_LABELS).map(([k, label]) => (
          <option key={k} value={k}>
            {label}
          </option>
        ))}
      </select>

      <div className="flex gap-2">
        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            applyFilters({ type: e.target.value });
          }}
          className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          aria-label="Filter by emergency type"
        >
          <option value="">All Types</option>
          {Object.entries(EMERGENCY_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="px-3 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium inline-flex items-center gap-1"
          title="Apply filters"
        >
          <Filter className="w-4 h-4" />
        </button>

        {(q || status || urgency || type) && (
          <button
            type="button"
            onClick={clearFilters}
            className="px-2.5 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100"
            title="Clear filters"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </form>
  );
}
