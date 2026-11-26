"use client";

import { RequestStatus, ResourceType } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Send, RefreshCw } from "lucide-react";
import { updateRequestStatus } from "@/actions/requests";
import { assignResourceToRequest } from "@/actions/resources";
import { useToast } from "@/components/providers/Providers";
import { RESOURCE_TYPE_LABELS, STATUS_LABELS } from "@/lib/constants";

interface AvailableResourceOption {
  id: string;
  name: string;
  type: ResourceType;
  capacity: number;
}

export function RequestActionPanel({
  requestId,
  currentStatus,
  availableResources,
}: {
  requestId: string;
  currentStatus: RequestStatus;
  availableResources: AvailableResourceOption[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [status, setStatus] = useState<RequestStatus>(currentStatus);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [resourceId, setResourceId] = useState(availableResources[0]?.id || "");
  const [note, setNote] = useState("");
  const [assigning, setAssigning] = useState(false);

  async function handleStatusUpdate(e: React.FormEvent) {
    e.preventDefault();
    setUpdatingStatus(true);
    const res = await updateRequestStatus({ requestId, status });
    if (!res.success) {
      showToast(res.error || "Failed to update status.", "error");
    } else {
      showToast("Request status updated!", "success");
      router.refresh();
    }
    setUpdatingStatus(false);
  }

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!resourceId) {
      showToast("Please select an available resource.", "error");
      return;
    }
    setAssigning(true);
    const res = await assignResourceToRequest({ requestId, resourceId, note });
    if (!res.success) {
      showToast(res.error || "Failed to assign resource.", "error");
    } else {
      showToast("Resource assigned and deployed!", "success");
      setNote("");
      router.refresh();
    }
    setAssigning(false);
  }

  const isCompletedOrCancelled =
    currentStatus === "RESCUED" || currentStatus === "CANCELLED";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Update Status Form */}
      <form
        onSubmit={handleStatusUpdate}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
      >
        <h2 className="text-base font-bold text-slate-900">Update Request Status</h2>
        <div>
          <label htmlFor="statusSelect" className="block text-xs font-semibold text-slate-600 mb-1">
            Current Workflow Status
          </label>
          <select
            id="statusSelect"
            value={status}
            onChange={(e) => setStatus(e.target.value as RequestStatus)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
          >
            {Object.entries(STATUS_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-1.5">
            Marking as Rescued or Cancelled automatically releases assigned resources if they have no other active missions.
          </p>
        </div>
        <button
          type="submit"
          disabled={updatingStatus}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold"
        >
          {updatingStatus ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          Save Status
        </button>
      </form>

      {/* Assign Resource Form */}
      <form
        onSubmit={handleAssign}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
      >
        <h2 className="text-base font-bold text-slate-900">Assign Available Resource</h2>
        {isCompletedOrCancelled ? (
          <p className="text-sm text-slate-500">
            This request is {STATUS_LABELS[currentStatus].toLowerCase()}. Re-open status if a new resource is needed.
          </p>
        ) : availableResources.length === 0 ? (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
            No AVAILABLE resources right now. Add a new resource or wait for a deployed unit to complete its mission.
          </p>
        ) : (
          <>
            <div>
              <label
                htmlFor="resourceSelect"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Available Rescue Unit
              </label>
              <select
                id="resourceSelect"
                value={resourceId}
                onChange={(e) => setResourceId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
                {availableResources.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({RESOURCE_TYPE_LABELS[r.type]} &bull; Cap: {r.capacity})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="assignNote" className="block text-xs font-semibold text-slate-600 mb-1">
                Dispatch Note (Optional)
              </label>
              <input
                id="assignNote"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Approach from east road, bring life jackets"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={assigning}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold"
            >
              {assigning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Assign &amp; Deploy Resource
            </button>
          </>
        )}
      </form>
    </div>
  );
}
