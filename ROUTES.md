# FloodGuard Routes & Architecture Reference

This document maps every page route and API endpoint in FloodGuard, detailing access permissions, rendering strategy, and mutations/APIs used.

## Page Routes

| Path | Who Can Access | Purpose | Rendering Strategy | Server Actions / APIs Used |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Public | Landing page with live stats, CTAs, and "How it works" workflow | Server Component (SSR, `force-dynamic`) | Direct Prisma queries (`rescueRequest.count`, `resource.count`) |
| `/login` | Public | Credentials sign-in form with role-based redirect | Client Component | `next-auth/react` `signIn("credentials")`, `GET /api/auth/session` |
| `/register` | Public | Citizen-only registration form | Client Component | `POST /api/register`, `signIn("credentials")` |
| `/map` | Public | Privacy-safe live flood demand map with urgency markers & heat circles | Client Component (`next/dynamic` Leaflet, `ssr: false`) | `GET /api/requests` |
| `/request/new` | `CITIZEN`, `OPERATOR`, `ADMIN` | Submit SOS request with interactive map pin picker & browser geolocation | Server Component wrapper + Client Form/Map | Server Action: `createRescueRequest` |
| `/my-requests` | `CITIZEN`, `OPERATOR`, `ADMIN` | List of signed-in user's own rescue requests with status badges | Server Component (`force-dynamic`) | Direct Prisma query scoped to `session.user.id` |
| `/my-requests/[id]` | Request Owner, `OPERATOR`, `ADMIN` | Request detail, status timeline, assigned resource, cancel button (if `PENDING`) | Server Component + Client `CancelRequestButton` | Direct Prisma query; Server Action: `cancelMyRequest` |
| `/dashboard` | `OPERATOR`, `ADMIN` | KPI overview cards + Recharts (status pie, urgency bar, daily line) | Server Component + Client `DashboardCharts` | Direct Prisma queries |
| `/dashboard/requests` | `OPERATOR`, `ADMIN` | Paginated requests table with search and status/urgency/type filters | Server Component + Client `RequestsFilters` | Direct Prisma queries with searchParams |
| `/dashboard/requests/[id]` | `OPERATOR`, `ADMIN` | Full request detail, status updater, available resource assignment, history | Server Component + Client `RequestActionPanel` | Server Actions: `updateRequestStatus`, `assignResourceToRequest` |
| `/dashboard/clusters` | `OPERATOR`, `ADMIN` | 2 km Haversine cluster map, priority scores, recommendations, batch dispatch | Server Component + Client `ClustersDashboardClient` & `ClusterMap` | `clusterRescueRequests`, `recommendResourcesForCluster`, Server Action: `assignResourceToCluster` |
| `/dashboard/resources` | `OPERATOR`, `ADMIN` | Full CRUD and quick status control for rescue fleet resources | Server Component + Client `ResourcesManager` | Server Actions: `createResource`, `updateResource`, `updateResourceStatus`, `deleteResource` |
| `/dashboard/reports` | `OPERATOR`, `ADMIN` | Date-range filtered summary totals and breakdowns + CSV download | Server Component | Direct Prisma query; link to `GET /api/reports/export` |
| `/dashboard/users` | `ADMIN` only | View all users and update user roles (`CITIZEN`, `OPERATOR`, `ADMIN`) | Server Component + Client `UsersManager` | Server Action: `updateUserRole` |

---

## API Route Handlers

| Endpoint | Method | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/auth/[...nextauth]` | `GET`, `POST` | Public | NextAuth.js Credentials authentication, JWT issuance, and session retrieval |
| `/api/register` | `POST` | Public | Validates input with Zod, hashes password with bcryptjs, creates `CITIZEN` user |
| `/api/requests` | `GET` | Public | Returns non-cancelled requests with public-safe fields only (no names, emails, or phones) |
| `/api/clusters` | `GET` | `OPERATOR`, `ADMIN` | Computes 2 km Haversine clusters and resource recommendations as JSON |
| `/api/reports/export` | `GET` | `OPERATOR`, `ADMIN` | Exports filtered rescue requests as a downloadable `.csv` file |
