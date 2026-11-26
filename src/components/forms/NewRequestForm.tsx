"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Crosshair, Loader2, Send, MapPin } from "lucide-react";
import { createRescueRequest } from "@/actions/requests";
import { useToast } from "@/components/providers/Providers";
import { DEFAULT_MAP_CENTER, EMERGENCY_LABELS, URGENCY_LABELS } from "@/lib/constants";

const MapPicker = dynamic(() => import("@/components/maps/MapPicker"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-72 sm:h-80 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm text-slate-500">
      Loading interactive map...
    </div>
  ),
});

export function NewRequestForm({ defaultPhone }: { defaultPhone?: string }) {
  const router = useRouter();
  const { showToast } = useToast();

  const [lat, setLat] = useState<number>(DEFAULT_MAP_CENTER[0]);
  const [lng, setLng] = useState<number>(DEFAULT_MAP_CENTER[1]);
  const [address, setAddress] = useState("");
  const [emergencyType, setEmergencyType] = useState("TRAPPED");
  const [peopleCount, setPeopleCount] = useState<number>(2);
  const [urgency, setUrgency] = useState("HIGH");
  const [contactPhone, setContactPhone] = useState(defaultPhone || "");
  const [description, setDescription] = useState("");
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      showToast("Geolocation is not supported by your browser.", "error");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(6)));
        setLng(Number(pos.coords.longitude.toFixed(6)));
        setLocating(false);
        showToast("Location updated from GPS!", "success");
      },
      () => {
        setLocating(false);
        showToast(
          "Could not get your GPS location. Click directly on the map to place the pin.",
          "error"
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    const res = await createRescueRequest({
      lat,
      lng,
      address,
      emergencyType,
      peopleCount,
      urgency,
      contactPhone,
      description,
    });

    if (!res.success || !res.data) {
      showToast(res.error || "Could not submit rescue request.", "error");
      setSubmitting(false);
      return;
    }

    showToast("Rescue request submitted! Operators have been alerted.", "success");
    router.push(`/my-requests/${res.data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Location Picker */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-red-600" />
              1. Pin Your Emergency Location
            </h2>
            <p className="text-sm text-slate-600">
              Click anywhere on the map or use your device GPS to mark where rescue is needed.
            </p>
          </div>
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 text-sm font-semibold transition-colors shrink-0"
          >
            {locating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Crosshair className="w-4 h-4" />
            )}
            Use my current location
          </button>
        </div>

        <MapPicker
          lat={lat}
          lng={lng}
          onSelect={(newLat, newLng) => {
            setLat(newLat);
            setLng(newLng);
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lat" className="block text-xs font-semibold text-slate-600 mb-1">
              Latitude
            </label>
            <input
              id="lat"
              type="number"
              step="any"
              required
              value={lat}
              onChange={(e) => setLat(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-slate-50"
            />
          </div>
          <div>
            <label htmlFor="lng" className="block text-xs font-semibold text-slate-600 mb-1">
              Longitude
            </label>
            <input
              id="lng"
              type="number"
              step="any"
              required
              value={lng}
              onChange={(e) => setLng(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-slate-50"
            />
          </div>
        </div>

        <div>
          <label htmlFor="address" className="block text-sm font-medium text-slate-700 mb-1">
            Address / Nearest Landmark
          </label>
          <input
            id="address"
            type="text"
            required
            minLength={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g., House 14, Near Kankarbagh Water Tower, Patna"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
          />
        </div>
      </div>

      {/* Emergency Details */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">2. Emergency Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="emergencyType"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Emergency Type
            </label>
            <select
              id="emergencyType"
              value={emergencyType}
              onChange={(e) => setEmergencyType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            >
              {Object.entries(EMERGENCY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="urgency" className="block text-sm font-medium text-slate-700 mb-1">
              Urgency Level
            </label>
            <select
              id="urgency"
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            >
              {Object.entries(URGENCY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="peopleCount"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Number of People Stranded
            </label>
            <input
              id="peopleCount"
              type="number"
              min={1}
              max={500}
              required
              value={peopleCount}
              onChange={(e) => setPeopleCount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contactPhone"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Contact Phone Number
            </label>
            <input
              id="contactPhone"
              type="tel"
              required
              minLength={7}
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Situation Description
          </label>
          <textarea
            id="description"
            rows={4}
            required
            minLength={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe water level, rooftop/floor location, elderly/children/medical needs..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm transition-colors"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Submitting SOS Request...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Submit Rescue Request
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
