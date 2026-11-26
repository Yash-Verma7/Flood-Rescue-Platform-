# FloodGuard: Flood Rescue Resource Optimization Platform

An emergency management web application built for **INT257 - Modern Web Application Development**. Citizens affected by flooding submit geo-located rescue requests, while emergency operators visualize demand clusters, receive rule-based resource recommendations, and coordinate rescue deployments.

---

## Project Objectives

1. Enable stranded citizens to quickly submit SOS rescue requests with GPS coordinates or interactive map pins.
2. Provide a privacy-safe public situational map displaying flood demand hotspots without exposing personal details.
3. Automatically group nearby active rescue requests using Haversine distance clustering (`2 km` radius) and rank them by weighted urgency & headcount.
4. Assist operators with rule-based rescue resource matching and proximity sorting.
5. Track end-to-end rescue lifecycle (`PENDING` → `ASSIGNED` → `IN_PROGRESS` → `RESCUED` / `CANCELLED`) with analytics and CSV reporting.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS (responsive, mobile-first emergency UI)
- **Database & ORM:** PostgreSQL (Neon / Supabase) + Prisma ORM
- **Authentication & RBAC:** NextAuth.js (Credentials provider, bcryptjs, JWT sessions with role in token, `middleware.ts` route protection)
- **Maps:** Leaflet + `react-leaflet` + OpenStreetMap tiles (loaded via `next/dynamic` with `ssr: false`, no API key required)
- **Charts:** Recharts (Pie, Bar, and Line charts)
- **Validation:** Zod
- **Mutations:** Next.js Server Actions (with Route Handlers for Auth, Registration, Public Map Feed, Clusters API, and CSV Export)

---

## Core & Role-Wise Features

### Public
- **SSR Landing Page (`/`):** Displays live database stats (total requests, rescued, pending, available resources) and workflow overview.
- **Public Live Demand Map (`/map`):** Interactive OpenStreetMap view showing urgency-colored markers and heatmap-style demand circles with zero personal data exposed.

### Citizen (`CITIZEN`)
- **Public Signup (`/register`):** Creates citizen accounts only.
- **Submit Rescue Request (`/request/new`):** Interactive Leaflet pin-picker + browser "Use my current location" GPS button + emergency details form.
- **My Requests (`/my-requests` & `/my-requests/[id]`):** View own requests, status timeline, assigned rescue units, and cancel pending requests.

### Operator (`OPERATOR`)
- **Operations Dashboard (`/dashboard`):** KPI cards and Recharts analytics (requests by status, urgency, and daily volume).
- **Requests Management (`/dashboard/requests` & `/dashboard/requests/[id]`):** Search, filter, paginate, update status, and assign available resources.
- **Geospatial Clustering & Optimization (`/dashboard/clusters`):** Union-Find clustering within 2 km, priority scoring, rule-based resource recommendations, Haversine nearest-unit ranking, and one-click cluster dispatch.
- **Resource Fleet CRUD (`/dashboard/resources`):** Add, edit, delete, and update status of boats, rescue teams, medical units, helicopters, and food supplies.
- **Reports & CSV Export (`/dashboard/reports`):** Date-range filtering and downloadable CSV operations report.

### Admin (`ADMIN`)
- Includes all Operator and Citizen capabilities.
- **User & Role Management (`/dashboard/users`):** View all users and promote/demote roles (`CITIZEN`, `OPERATOR`, `ADMIN`).

---

## Folder Structure

```text
floodguard/
├── prisma/
│   ├── schema.prisma          # PostgreSQL models, enums, and indexes
│   └── seed.ts                # Demo users, resources, and 40 Patna flood requests
├── src/
│   ├── actions/               # Server Actions (requests, resources, users)
│   ├── app/
│   │   ├── api/               # Route handlers (auth, register, requests, clusters, export)
│   │   ├── dashboard/         # Protected operator/admin command center pages
│   │   ├── login/             # Sign-in page
│   │   ├── map/               # Public live demand map
│   │   ├── my-requests/       # Citizen request list & detail pages
│   │   ├── register/          # Citizen registration page
│   │   ├── request/new/       # Citizen SOS submission page with map picker
│   │   ├── layout.tsx         # Root layout with Providers and Navbar
│   │   └── page.tsx           # SSR Landing page
│   ├── components/            # Reusable UI, charts, forms, maps, layout components
│   ├── lib/                   # Prisma client, Auth config, Zod schemas, Clustering, Recommendations
│   ├── types/                 # NextAuth TypeScript module augmentations
│   └── middleware.ts          # Role-based route protection middleware
├── .env.example               # Required environment variables template
├── ROUTES.md                  # Complete route & data-flow documentation
└── package.json
```

---

## Environment Configuration

Copy `.env.example` to `.env` and fill in your PostgreSQL connection string and NextAuth secret:

```env
DATABASE_URL="postgresql://user:password@host:5432/floodguard?sslmode=require"
NEXTAUTH_SECRET="generate-a-long-random-secret-via-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
```

---

## Local Setup & Installation

```bash
# 1. Install dependencies (also runs `prisma generate` via postinstall)
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env with your Neon/Supabase/local PostgreSQL DATABASE_URL and NEXTAUTH_SECRET

# 3. Run database migrations
npx prisma migrate dev --name init

# 4. Seed demo users, resources, and 40 realistic Patna rescue requests
npx prisma db seed

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Demo Credentials (Seeded)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@floodguard.com` | `Admin@123` |
| **Operator 1** | `operator1@floodguard.com` | `Operator@123` |
| **Operator 2** | `operator2@floodguard.com` | `Operator@123` |
| **Citizen 1** | `citizen1@floodguard.com` | `Citizen@123` |
| **Citizen 2** | `citizen2@floodguard.com` | `Citizen@123` |
| **Citizen 3** | `citizen3@floodguard.com` | `Citizen@123` |

---

## Deployment Guide (Vercel + Neon PostgreSQL)

1. **Create a Neon Database:** Sign up at Neon, create a PostgreSQL project, and copy the pooled `DATABASE_URL`.
2. **Push Code to GitHub:** Push this repository to your GitHub account.
3. **Import in Vercel:** Create a new Vercel project from the GitHub repo.
4. **Configure Environment Variables in Vercel:**
   - `DATABASE_URL` = your Neon PostgreSQL connection string
   - `NEXTAUTH_SECRET` = strong random 32+ char string
   - `NEXTAUTH_URL` = `https://your-vercel-domain.vercel.app`
5. **Deploy:** Vercel automatically runs `postinstall` (`prisma generate`) and `npm run build` (`prisma generate && next build`).
6. **Run Migrations & Seed against Neon:** From your terminal with `DATABASE_URL` pointing to Neon:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

---

## Project Links & Team Details

- **GitHub Repository:** `https://github.com/<your-username>/floodguard` *(placeholder)*
- **Course:** INT257 — Modern Web Application Development
- **Student / Team Details:** `<Name / Registration Number / Section>` *(placeholder)*
