"use client";

import { EmergencyType, RequestStatus, Urgency } from "@prisma/client";
import "leaflet/dist/leaflet.css";
import { Circle, CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import {
  DEFAULT_MAP_CENTER,
  EMERGENCY_LABELS,
  STATUS_LABELS,
  URGENCY_LABELS,
  URGENCY_MAP_HEX,
} from "@/lib/constants";

export interface PublicMapRequest {
  id: string;
  lat: number;
  lng: number;
  address: string;
  emergencyType: EmergencyType;
  peopleCount: number;
  urgency: Urgency;
  status: RequestStatus;
  createdAt: string;
}

const HEAT_RADIUS_BY_URGENCY: Record<Urgency, number> = {
  LOW: 250,
  MEDIUM: 400,
  HIGH: 550,
  CRITICAL: 750,
};

export default function PublicDemandMap({
  requests,
}: {
  requests: PublicMapRequest[];
}) {
  const center: [number, number] =
    requests.length > 0
      ? [requests[0].lat, requests[0].lng]
      : DEFAULT_MAP_CENTER;

  return (
    <div className="w-full h-[540px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
      <MapContainer center={center} zoom={12} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {requests.map((req) => {
          const color = URGENCY_MAP_HEX[req.urgency];
          const heatRadius =
            HEAT_RADIUS_BY_URGENCY[req.urgency] + Math.min(req.peopleCount * 20, 400);

          return (
            <div key={req.id}>
              {/* Heatmap-style translucent demand circle */}
              <Circle
                center={[req.lat, req.lng]}
                radius={heatRadius}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: req.status === "RESCUED" ? 0.08 : 0.2,
                  weight: 0,
                }}
              />
              {/* Urgency-colored marker */}
              <CircleMarker
                center={[req.lat, req.lng]}
                radius={req.urgency === "CRITICAL" ? 9 : 7}
                pathOptions={{
                  color: "#ffffff",
                  weight: 2,
                  fillColor: color,
                  fillOpacity: 0.95,
                }}
              >
                <Popup>
                  <div className="text-xs space-y-1 min-w-[180px]">
                    <p className="font-bold text-slate-900">
                      {URGENCY_LABELS[req.urgency]} Priority &bull;{" "}
                      {STATUS_LABELS[req.status]}
                    </p>
                    <p className="text-slate-700">{req.address}</p>
                    <p className="text-slate-600">
                      Type: {EMERGENCY_LABELS[req.emergencyType]}
                    </p>
                    <p className="text-slate-600">
                      People affected: <strong>{req.peopleCount}</strong>
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Reported: {new Date(req.createdAt).toLocaleString()}
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            </div>
          );
        })}
      </MapContainer>
    </div>
  );
}
