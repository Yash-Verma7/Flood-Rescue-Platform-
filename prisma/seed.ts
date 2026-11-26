import {
  EmergencyType,
  PrismaClient,
  RequestStatus,
  ResourceStatus,
  ResourceType,
  Role,
  Urgency,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Geographic clusters around Patna, Bihar (~25.59, 85.13)
const PATNA_ZONES = [
  {
    name: "Kankarbagh Sector",
    baseLat: 25.598,
    baseLng: 85.161,
    landmarks: [
      "Near Kankarbagh Water Tower",
      "Main Road Hanuman Nagar",
      "Lohia Nagar Park Lane",
      "PC Colony Block C",
      "Rajendra Nagar Terminal Road",
    ],
  },
  {
    name: "Danapur & Digha Ghat",
    baseLat: 25.635,
    baseLng: 85.075,
    landmarks: [
      "Digha Ghat Embankment",
      "Danapur Cantt Main Bazar",
      "Kurji Baluper Colony",
      "Ashiana-Digha Road Sector 2",
      "Takiyapar Low-lying Ward",
    ],
  },
  {
    name: "Patna City & Gandhi Ghat",
    baseLat: 25.612,
    baseLng: 85.205,
    landmarks: [
      "Gandhi Ghat Riverfront",
      "Gulzarbagh Station Road",
      "Alamganj Main Chowk",
      "Mahendru Ghat Lane",
      "Agamkuan Overbridge East",
    ],
  },
  {
    name: "Phulwari Sharif & Gardanibagh",
    baseLat: 25.572,
    baseLng: 85.098,
    landmarks: [
      "Phulwari Sharif Eidgah Road",
      "Gardanibagh Stadium Gate 3",
      "Anisabad Golambar",
      "Chitkohra Bazar Bridge",
      "Beur Jail Road Colony",
    ],
  },
];

async function main() {
  console.log("Seeding FloodGuard database...");

  const adminHash = await bcrypt.hash("Admin@123", 10);
  const operatorHash = await bcrypt.hash("Operator@123", 10);
  const citizenHash = await bcrypt.hash("Citizen@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@floodguard.com" },
    update: {},
    create: {
      name: "System Admin",
      email: "admin@floodguard.com",
      phone: "+91 9800000001",
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  const operator1 = await prisma.user.upsert({
    where: { email: "operator1@floodguard.com" },
    update: {},
    create: {
      name: "Rajesh Verma (NDRF Ops)",
      email: "operator1@floodguard.com",
      phone: "+91 9800000002",
      passwordHash: operatorHash,
      role: Role.OPERATOR,
    },
  });

  await prisma.user.upsert({
    where: { email: "operator2@floodguard.com" },
    update: {},
    create: {
      name: "Priya Singh (SDMA Control)",
      email: "operator2@floodguard.com",
      phone: "+91 9800000003",
      passwordHash: operatorHash,
      role: Role.OPERATOR,
    },
  });

  const citizen1 = await prisma.user.upsert({
    where: { email: "citizen1@floodguard.com" },
    update: {},
    create: {
      name: "Aarav Kumar",
      email: "citizen1@floodguard.com",
      phone: "+91 9876543210",
      passwordHash: citizenHash,
      role: Role.CITIZEN,
    },
  });

  const citizen2 = await prisma.user.upsert({
    where: { email: "citizen2@floodguard.com" },
    update: {},
    create: {
      name: "Sneha Kumari",
      email: "citizen2@floodguard.com",
      phone: "+91 9876543211",
      passwordHash: citizenHash,
      role: Role.CITIZEN,
    },
  });

  const citizen3 = await prisma.user.upsert({
    where: { email: "citizen3@floodguard.com" },
    update: {},
    create: {
      name: "Mohammad Tariq",
      email: "citizen3@floodguard.com",
      phone: "+91 9876543212",
      passwordHash: citizenHash,
      role: Role.CITIZEN,
    },
  });

  const citizens = [citizen1, citizen2, citizen3];

  const existingResources = await prisma.resource.count();
  let createdResources = await prisma.resource.findMany();

  if (existingResources === 0) {
    const resourceSeeds = [
      {
        name: "NDRF Motor Boat Alpha-1",
        type: ResourceType.BOAT,
        capacity: 14,
        status: ResourceStatus.AVAILABLE,
        baseLat: 25.605,
        baseLng: 85.155,
      },
      {
        name: "SDRF Inflatable Boat Bravo-2",
        type: ResourceType.BOAT,
        capacity: 10,
        status: ResourceStatus.AVAILABLE,
        baseLat: 25.631,
        baseLng: 85.082,
      },
      {
        name: "Patna Flood Boat Charlie-3",
        type: ResourceType.BOAT,
        capacity: 12,
        status: ResourceStatus.DEPLOYED,
        baseLat: 25.614,
        baseLng: 85.198,
      },
      {
        name: "Rapid Swift-Water Rescue Team 1",
        type: ResourceType.RESCUE_TEAM,
        capacity: 8,
        status: ResourceStatus.AVAILABLE,
        baseLat: 25.588,
        baseLng: 85.128,
      },
      {
        name: "NDRF Tactical Rescue Squad 2",
        type: ResourceType.RESCUE_TEAM,
        capacity: 10,
        status: ResourceStatus.DEPLOYED,
        baseLat: 25.576,
        baseLng: 85.102,
      },
      {
        name: "PMCH Mobile Medical Unit-1",
        type: ResourceType.MEDICAL_UNIT,
        capacity: 6,
        status: ResourceStatus.AVAILABLE,
        baseLat: 25.62,
        baseLng: 85.16,
      },
      {
        name: "Bihta Air Rescue Chopper-1",
        type: ResourceType.HELICOPTER,
        capacity: 18,
        status: ResourceStatus.AVAILABLE,
        baseLat: 25.565,
        baseLng: 85.088,
      },
      {
        name: "District Relief Food & Water Convoy",
        type: ResourceType.FOOD_SUPPLY,
        capacity: 120,
        status: ResourceStatus.MAINTENANCE,
        baseLat: 25.595,
        baseLng: 85.14,
      },
    ];

    for (const r of resourceSeeds) {
      await prisma.resource.create({ data: r });
    }
    createdResources = await prisma.resource.findMany();
  }

  const existingRequests = await prisma.rescueRequest.count();
  if (existingRequests === 0) {
    const emergencyTypes: EmergencyType[] = [
      EmergencyType.TRAPPED,
      EmergencyType.MEDICAL,
      EmergencyType.EVACUATION,
      EmergencyType.FOOD_WATER,
      EmergencyType.OTHER,
    ];

    const urgencies: Urgency[] = [
      Urgency.CRITICAL,
      Urgency.HIGH,
      Urgency.HIGH,
      Urgency.MEDIUM,
      Urgency.LOW,
    ];

    const statuses: RequestStatus[] = [
      RequestStatus.PENDING,
      RequestStatus.PENDING,
      RequestStatus.PENDING,
      RequestStatus.ASSIGNED,
      RequestStatus.IN_PROGRESS,
      RequestStatus.RESCUED,
      RequestStatus.RESCUED,
      RequestStatus.CANCELLED,
    ];

    const descriptions = [
      "Ground floor completely submerged; family waiting on rooftop with elderly parents.",
      "Rising river water blocked lane access; diabetic patient needs urgent evacuation.",
      "6 people including 2 young children stranded on second-floor terrace without clean drinking water.",
      "Power out since last night, water waist-deep outside building entrance.",
      "Pregnant woman experiencing distress; ambulance unable to enter flooded street.",
      "Community shelter running low on food packets and drinking water for 14 residents.",
      "Boundary wall collapsed due to flood current; immediate boat evacuation requested.",
      "Senior citizens trapped inside ground-floor apartment; water level rising steadily.",
    ];

    const now = Date.now();
    const deployedBoat = createdResources.find((r) => r.status === ResourceStatus.DEPLOYED);

    for (let i = 0; i < 40; i++) {
      const zone = PATNA_ZONES[i % PATNA_ZONES.length];
      const landmark = zone.landmarks[i % zone.landmarks.length];
      const citizen = citizens[i % citizens.length];

      // Deterministic small scatter (~0.008 deg ~ < 1 km) so requests form tight clusters
      const offsetLat = (((i * 7) % 13) - 6) * 0.0014;
      const offsetLng = (((i * 11) % 13) - 6) * 0.0016;

      const status = statuses[i % statuses.length];
      const urgency = urgencies[i % urgencies.length];
      const emergencyType = emergencyTypes[i % emergencyTypes.length];
      const peopleCount = ((i * 3) % 9) + 1;
      const daysAgo = i % 7;
      const createdAt = new Date(now - daysAgo * 24 * 60 * 60 * 1000 - (i * 37) * 60 * 1000);

      const req = await prisma.rescueRequest.create({
        data: {
          userId: citizen.id,
          lat: Number((zone.baseLat + offsetLat).toFixed(6)),
          lng: Number((zone.baseLng + offsetLng).toFixed(6)),
          address: `${landmark}, ${zone.name}, Patna`,
          emergencyType,
          peopleCount,
          urgency,
          description: descriptions[i % descriptions.length],
          contactPhone: citizen.phone || "+91 9876543210",
          status,
          createdAt,
          updatedAt: createdAt,
        },
      });

      if (
        (status === RequestStatus.ASSIGNED ||
          status === RequestStatus.IN_PROGRESS ||
          status === RequestStatus.RESCUED) &&
        deployedBoat
      ) {
        await prisma.assignment.create({
          data: {
            requestId: req.id,
            resourceId: deployedBoat.id,
            assignedById: i % 2 === 0 ? operator1.id : admin.id,
            note:
              status === RequestStatus.RESCUED
                ? "Evacuation completed safely"
                : "Unit dispatched to sector coordinates",
            createdAt,
          },
        });
      }
    }
  }

  console.log("Seed completed successfully!");
  console.log("Demo Accounts:");
  console.log("  Admin:    admin@floodguard.com / Admin@123");
  console.log("  Operator: operator1@floodguard.com / Operator@123");
  console.log("  Citizen:  citizen1@floodguard.com / Citizen@123");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
