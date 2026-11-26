"use client";

import { ResourceStatus, ResourceType } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Edit2, Loader2, Plus, Trash2, X } from "lucide-react";
import {
  createResource,
  deleteResource,
  updateResource,
  updateResourceStatus,
} from "@/actions/resources";
import { useToast } from "@/components/providers/Providers";
import { ResourceStatusBadge, ResourceTypeBadge } from "@/components/ui/Badges";
import {
  DEFAULT_MAP_CENTER,
  RESOURCE_STATUS_LABELS,
  RESOURCE_TYPE_LABELS,
} from "@/lib/constants";

export interface ResourceItem {
  id: string;
  name: string;
  type: ResourceType;
  capacity: number;
  status: ResourceStatus;
  baseLat: number;
  baseLng: number;
  createdAt: string;
}

export function ResourcesManager({ resources }: { resources: ResourceItem[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<ResourceType>("BOAT");
  const [capacity, setCapacity] = useState<number>(12);
  const [status, setStatus] = useState<ResourceStatus>("AVAILABLE");
  const [baseLat, setBaseLat] = useState<number>(DEFAULT_MAP_CENTER[0]);
  const [baseLng, setBaseLng] = useState<number>(DEFAULT_MAP_CENTER[1]);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setName("");
    setType("BOAT");
    setCapacity(12);
    setStatus("AVAILABLE");
    setBaseLat(DEFAULT_MAP_CENTER[0]);
    setBaseLng(DEFAULT_MAP_CENTER[1]);
  }

  function startEdit(res: ResourceItem) {
    setEditingId(res.id);
    setName(res.name);
    setType(res.type);
    setCapacity(res.capacity);
    setStatus(res.status);
    setBaseLat(res.baseLat);
    setBaseLng(res.baseLng);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = { name, type, capacity, status, baseLat, baseLng };
    const result = editingId
      ? await updateResource(editingId, payload)
      : await createResource(payload);

    if (!result.success) {
      showToast(result.error || "Failed to save resource.", "error");
    } else {
      showToast(
        editingId ? "Resource updated!" : "Resource added to fleet!",
        "success"
      );
      resetForm();
      router.refresh();
    }
    setSaving(false);
  }

  async function handleQuickStatus(resourceId: string, newStatus: ResourceStatus) {
    const result = await updateResourceStatus({ resourceId, status: newStatus });
    if (!result.success) {
      showToast(result.error || "Could not change status.", "error");
    } else {
      showToast("Resource status updated.", "success");
      router.refresh();
    }
  }

  async function handleDelete(resourceId: string, resourceName: string) {
    if (!confirm(`Delete resource "${resourceName}"?`)) return;
    const result = await deleteResource(resourceId);
    if (!result.success) {
      showToast(result.error || "Could not delete resource.", "error");
    } else {
      showToast("Resource deleted.", "success");
      if (editingId === resourceId) resetForm();
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {/* Add / Edit Resource Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {editingId ? "Edit Rescue Resource" : "Add New Rescue Resource"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="resName" className="block text-xs font-semibold text-slate-600 mb-1">
              Unit Name
            </label>
            <input
              id="resName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., NDRF Motor Boat Alpha-1"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="resType" className="block text-xs font-semibold text-slate-600 mb-1">
              Resource Type
            </label>
            <select
              id="resType"
              value={type}
              onChange={(e) => setType(e.target.value as ResourceType)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {Object.entries(RESOURCE_TYPE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="resCap" className="block text-xs font-semibold text-slate-600 mb-1">
              Capacity (People / Kits)
            </label>
            <input
              id="resCap"
              type="number"
              min={1}
              max={1000}
              required
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="resStatus" className="block text-xs font-semibold text-slate-600 mb-1">
              Status
            </label>
            <select
              id="resStatus"
              value={status}
              onChange={(e) => setStatus(e.target.value as ResourceStatus)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {Object.entries(RESOURCE_STATUS_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="resLat" className="block text-xs font-semibold text-slate-600 mb-1">
              Base Latitude
            </label>
            <input
              id="resLat"
              type="number"
              step="any"
              required
              value={baseLat}
              onChange={(e) => setBaseLat(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="resLng" className="block text-xs font-semibold text-slate-600 mb-1">
              Base Longitude
            </label>
            <input
              id="resLng"
              type="number"
              step="any"
              required
              value={baseLng}
              onChange={(e) => setBaseLng(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {editingId ? "Update Resource" : "Add Resource"}
          </button>
        </div>
      </form>

      {/* Resources Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {resources.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No rescue resources registered yet. Add one above to begin dispatching.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Resource Name</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Capacity</th>
                  <th className="py-3.5 px-4">Base Coordinates</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Quick Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {resources.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {res.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <ResourceTypeBadge type={res.type} />
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">
                      {res.capacity}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {res.baseLat.toFixed(4)}, {res.baseLng.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-4">
                      <ResourceStatusBadge status={res.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={res.status}
                        onChange={(e) =>
                          handleQuickStatus(res.id, e.target.value as ResourceStatus)
                        }
                        aria-label={`Change status for ${res.name}`}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs bg-white"
                      >
                        {Object.entries(RESOURCE_STATUS_LABELS).map(([k, label]) => (
                          <option key={k} value={k}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(res)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                          title="Edit resource"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(res.id, res.name)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50"
                          title="Delete resource"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
