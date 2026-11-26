import { ResourceStatus, ResourceType } from "@prisma/client";
import { haversineDistanceKm, RequestCluster } from "@/lib/clustering";

export interface AvailableResource {
  id: string;
  name: string;
  type: ResourceType;
  capacity: number;
  status: ResourceStatus;
  baseLat: number;
  baseLng: number;
}

export interface RecommendedResourceMatch {
  id: string;
  name: string;
  type: ResourceType;
  capacity: number;
  distanceKm: number;
  reason: string;
}

export interface ClusterRecommendation {
  neededSummary: string[];
  nearestAvailable: RecommendedResourceMatch[];
}

const DEFAULT_BOAT_CAPACITY = 10;

export function recommendResourcesForCluster(
  cluster: RequestCluster,
  availableResources: AvailableResource[]
): ClusterRecommendation {
  const neededTypes = new Set<ResourceType>();
  const neededSummary: string[] = [];

  // Rule 1: Boats needed based on totalPeople / boat capacity
  const boatsAvailable = availableResources.filter((r) => r.type === ResourceType.BOAT);
  const avgBoatCap =
    boatsAvailable.length > 0
      ? Math.max(
          1,
          Math.round(
            boatsAvailable.reduce((sum, b) => sum + b.capacity, 0) /
              boatsAvailable.length
          )
        )
      : DEFAULT_BOAT_CAPACITY;

  const boatsNeeded = Math.max(1, Math.ceil(cluster.totalPeople / avgBoatCap));
  neededSummary.push(
    `${boatsNeeded} Rescue ${boatsNeeded === 1 ? "Boat" : "Boats"} (for ${cluster.totalPeople} people)`
  );
  neededTypes.add(ResourceType.BOAT);

  // Rule 2: Any MEDICAL emergency -> 1 Medical Unit
  if (cluster.emergencyTypes.includes("MEDICAL")) {
    neededSummary.push("1 Medical Unit (medical emergency present)");
    neededTypes.add(ResourceType.MEDICAL_UNIT);
  }

  // Rule 3: CRITICAL urgency -> 1 Rescue Team (+ Helicopter option if severe)
  if (cluster.maxUrgency === "CRITICAL") {
    neededSummary.push("1 Rescue Team (critical urgency)");
    neededTypes.add(ResourceType.RESCUE_TEAM);
    if (cluster.totalPeople >= 15) {
      neededTypes.add(ResourceType.HELICOPTER);
    }
  }

  // Rule 4: FOOD_WATER emergency -> 1 Food Supply
  if (cluster.emergencyTypes.includes("FOOD_WATER")) {
    neededSummary.push("1 Food & Water Supply");
    neededTypes.add(ResourceType.FOOD_SUPPLY);
  }

  // Rank all AVAILABLE resources by Haversine distance (prioritizing matching types)
  const scored = availableResources
    .filter((r) => r.status === ResourceStatus.AVAILABLE)
    .map((resource) => {
      const distanceKm = Number(
        haversineDistanceKm(
          cluster.centerLat,
          cluster.centerLng,
          resource.baseLat,
          resource.baseLng
        ).toFixed(2)
      );
      const isNeededType = neededTypes.has(resource.type);
      const reason = isNeededType
        ? "Matches cluster need & nearest available"
        : "Nearest available backup unit";

      return {
        id: resource.id,
        name: resource.name,
        type: resource.type,
        capacity: resource.capacity,
        distanceKm,
        isNeededType,
        reason,
      };
    })
    .sort((a, b) => {
      if (a.isNeededType !== b.isNeededType) {
        return a.isNeededType ? -1 : 1;
      }
      return a.distanceKm - b.distanceKm;
    });

  return {
    neededSummary,
    nearestAvailable: scored.slice(0, 4).map(({ isNeededType: _, ...rest }) => rest),
  };
}
