"use client";

import "leaflet/dist/leaflet.css";
import { Circle, CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { RequestCluster } from "@/lib/clustering";
import { AvailableResource } from "@/lib/recommend";
import {
  DEFAULT_MAP_CENTER,
  RESOURCE_TYPE_LABELS,
  URGENCY_LABELS,
  URGENCY_MAP_HEX,
} from "@/lib/constants";

export default function ClusterMap({
  clusters,
  availableResources,
}: {
  clusters: RequestCluster[];
  availableResources: AvailableResource[];
}) {
  const center: [number, number] =
    clusters.length > 0
      ? [clusters[0].centerLat, clusters[0].centerLng]
      : DEFAULT_MAP_CENTER;

  return (
    <div className="w-full h-[460px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
      <MapContainer center={center} zoom={12} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Cluster 2km Radius Zones & Center Markers */}
        {clusters.map((cluster, idx) => {
          const color = URGENCY_MAP_HEX[cluster.maxUrgency];
          return (
            <div key={cluster.id}>
              <Circle
                center={[cluster.centerLat, cluster.centerLng]}
                radius={2000}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.14,
                  weight: 2,
                  dashArray: "6 4",
                }}
              />
              <CircleMarker
                center={[cluster.centerLat, cluster.centerLng]}
                radius={11}
                pathOptions={{
                  color: "#0f172a",
                  weight: 2,
                  fillColor: color,
                  fillOpacity: 1,
                }}
              >
                <Popup>
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-slate-900">
                      Cluster #{idx + 1} (Score: {cluster.priorityScore})
                    </p>
                    <p>
                      Requests: <strong>{cluster.requestCount}</strong> (
                      {cluster.pendingCount} pending)
                    </p>
                    <p>
                      People Affected: <strong>{cluster.totalPeople}</strong>
                    </p>
                    <p>Max Urgency: {URGENCY_LABELS[cluster.maxUrgency]}</p>
                  </div>
                </Popup>
              </CircleMarker>

              {/* Individual Requests inside Cluster */}
              {cluster.requests.map((req) => (
                <CircleMarker
                  key={req.id}
                  center={[req.lat, req.lng]}
                  radius={5}
                  pathOptions={{
                    color: "#ffffff",
                    weight: 1.5,
                    fillColor: URGENCY_MAP_HEX[req.urgency],
                    fillOpacity: 0.9,
                  }}
                >
                  <Popup>
                    <div className="text-xs space-y-0.5">
                      <p className="font-semibold">{req.address}</p>
                      <p>
                        {URGENCY_LABELS[req.urgency]} &bull; {req.peopleCount} people &bull;{" "}
                        {req.status}
                      </p>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </div>
          );
        })}

        {/* Available Resource Base Locations */}
        {availableResources.map((res) => (
          <CircleMarker
            key={res.id}
            center={[res.baseLat, res.baseLng]}
            radius={7}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: "#16a34a",
              fillOpacity: 1,
            }}
          >
            <Popup>
              <div className="text-xs space-y-0.5">
                <p className="font-bold text-emerald-700">{res.name}</p>
                <p>
                  {RESOURCE_TYPE_LABELS[res.type]} &bull; Cap: {res.capacity}
                </p>
                <p className="text-emerald-600 font-medium">AVAILABLE</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
