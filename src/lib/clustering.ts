import { EmergencyType, RequestStatus, Urgency } from "@prisma/client";

export const CLUSTER_RADIUS_KM = 2;

export const URGENCY_WEIGHT: Record<Urgency, number> = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
  CRITICAL: 5,
};

const URGENCY_RANK: Record<Urgency, number> = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
  CRITICAL: 4,
};

export interface ClusterableRequest {
  id: string;
  lat: number;
  lng: number;
  address: string;
  peopleCount: number;
  urgency: Urgency;
  status: RequestStatus;
  emergencyType: EmergencyType;
}

export interface RequestCluster {
  id: string;
  centerLat: number;
  centerLng: number;
  requestIds: string[];
  pendingRequestIds: string[];
  requestCount: number;
  pendingCount: number;
  totalPeople: number;
  maxUrgency: Urgency;
  emergencyTypes: EmergencyType[];
  priorityScore: number;
  requests: ClusterableRequest[];
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth radius in km
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

class UnionFind {
  private parent: number[];

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
  }

  find(x: number): number {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(a: number, b: number): void {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA !== rootB) {
      this.parent[rootB] = rootA;
    }
  }
}

export function clusterRescueRequests(
  allRequests: ClusterableRequest[],
  radiusKm: number = CLUSTER_RADIUS_KM
): RequestCluster[] {
  // Only cluster active requests with status PENDING or ASSIGNED
  const active = allRequests.filter(
    (r) => r.status === RequestStatus.PENDING || r.status === RequestStatus.ASSIGNED
  );

  if (active.length === 0) return [];

  const uf = new UnionFind(active.length);

  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      const dist = haversineDistanceKm(
        active[i].lat,
        active[i].lng,
        active[j].lat,
        active[j].lng
      );
      if (dist <= radiusKm) {
        uf.union(i, j);
      }
    }
  }

  const groups = new Map<number, ClusterableRequest[]>();
  for (let i = 0; i < active.length; i++) {
    const root = uf.find(i);
    const group = groups.get(root) || [];
    group.push(active[i]);
    groups.set(root, group);
  }

  const clusters: Omit<RequestCluster, "id">[] = Array.from(groups.values()).map(
    (items) => {
      const count = items.length;
      const centerLat = items.reduce((acc, r) => acc + r.lat, 0) / count;
      const centerLng = items.reduce((acc, r) => acc + r.lng, 0) / count;
      const totalPeople = items.reduce((acc, r) => acc + r.peopleCount, 0);

      let maxUrgency: Urgency = items[0].urgency;
      for (const r of items) {
        if (URGENCY_RANK[r.urgency] > URGENCY_RANK[maxUrgency]) {
          maxUrgency = r.urgency;
        }
      }

      const priorityScore = items.reduce(
        (acc, r) => acc + r.peopleCount * URGENCY_WEIGHT[r.urgency],
        0
      );

      const emergencyTypes = Array.from(new Set(items.map((r) => r.emergencyType)));
      const pendingRequestIds = items
        .filter((r) => r.status === RequestStatus.PENDING)
        .map((r) => r.id);

      return {
        centerLat: Number(centerLat.toFixed(6)),
        centerLng: Number(centerLng.toFixed(6)),
        requestIds: items.map((r) => r.id),
        pendingRequestIds,
        requestCount: count,
        pendingCount: pendingRequestIds.length,
        totalPeople,
        maxUrgency,
        emergencyTypes,
        priorityScore,
        requests: items,
      };
    }
  );

  // Sort clusters by priorityScore descending
  clusters.sort((a, b) => b.priorityScore - a.priorityScore);

  return clusters.map((cluster, idx) => ({
    ...cluster,
    id: `cluster-${idx + 1}`,
  }));
}
