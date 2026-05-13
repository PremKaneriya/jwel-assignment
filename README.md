<div align="center">

# Smart Service Aggregator

Full stack service booking platform built with Next.js, Drizzle ORM, Neon Postgres, Redis, JWT auth, and a polished admin dashboard UI.

<p>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict-3178c6?style=for-the-badge" />
  <img alt="Drizzle" src="https://img.shields.io/badge/Drizzle-ORM-7aa63a?style=for-the-badge" />
  <img alt="Neon" src="https://img.shields.io/badge/Neon-Postgres-00e599?style=for-the-badge" />
  <img alt="Redis" src="https://img.shields.io/badge/Redis-PubSub-dc382d?style=for-the-badge" />
</p>

<p>
  <a href="#overview">Overview</a>
  <span> | </span>
  <a href="#features">Features</a>
  <span> | </span>
  <a href="#ui-preview">UI Preview</a>
  <span> | </span>
  <a href="#setup">Setup</a>
  <span> | </span>
  <a href="#api-routes">API Routes</a>
</p>

</div>

---

## Overview

This project is a complete implementation of the **Smart Service Aggregator** assignment with the requested changes:

| Original Assignment | Implemented Version |
| --- | --- |
| NestJS backend | Next.js App Router API backend |
| MongoDB | Neon Postgres |
| Database modeling | Drizzle ORM schema and SQL migration |
| Redis required | Redis rate limiting and Pub/Sub notifications |
| Backend only | Backend plus admin dashboard UI |

The application manages services, providers, customers, bookings, slot capacity, leave dates, dynamic pricing, payment retry flow, CSV reports, and notifications.

---

## Tech Stack

| Layer | Tools |
| --- | --- |
| Framework | Next.js 15, App Router |
| Language | TypeScript |
| Database | Neon Postgres |
| ORM | Drizzle ORM |
| Auth | JWT with secure HTTP-only cookie support |
| Validation | Zod |
| Passwords | bcryptjs |
| Messaging | Redis Pub/Sub |
| Rate Limit | Redis counter per user or IP |
| UI | Responsive dashboard built with CSS and local SVG icons |
| Deployment | Docker and Docker Compose |

---

## Features

### Authentication and Authorization

- Register customers and providers.
- Login with JWT.
- Admin user is created through the seed script.
- Role-based access for:
  - `admin`
  - `provider`
  - `customer`

### Service Management

- Providers can create and manage their own services.
- Admin can manage platform services.
- Services include price, description, provider ownership, and active status.

### Booking Rules

- Services operate from `10:00 AM` to `6:00 PM` UTC.
- Slots are divided into 30-minute intervals.
- Each service slot allows a maximum of 5 active bookings.
- Full slots return the next available slot.
- Provider leave dates block bookings.
- Bookings are scoped by role.

### Dynamic Pricing

| Rule | Behavior |
| --- | --- |
| Weekend surcharge | Adds 15% on Saturday or Sunday |
| Advance booking discount | Applies 10% discount when booked 7 or more days ahead |
| Final price | Calculated when the booking is created |

### Redis Notifications

Events are published to Redis and persisted in the database:

- `booking.created`
- `booking.cancelled`
- `payment.failed`

### Payment Retry Logic

- Payment retry endpoint supports a maximum of 2 attempts.
- Failed payment after the second attempt updates the booking and publishes a notification.

### Reports

- Monthly booking summary export as CSV.
- Admin can export platform bookings.
- Providers can export their own bookings.

---

## UI Preview

The frontend is included inside the same Next.js project.

| Page | Path | Purpose |
| --- | --- | --- |
| Operations Dashboard | `/` | Metrics, services, bookings, slot capacity, reports, notifications, API console |
| Auth Screen | `/auth` | Login UI and seed account preview |
| API Docs JSON | `/api/docs` | Lightweight OpenAPI-style route summary |

### Dashboard Sections

| Section | What it Shows |
| --- | --- |
| Metrics | Active services, bookings, revenue, payment retries |
| Slot Capacity | 30-minute booking slots with remaining capacity |
| Services | Provider-owned catalog table |
| Recent Bookings | Mock role-scoped booking queue |
| Provider Leaves | Dates where providers cannot receive bookings |
| Create Booking | UI form matching the booking API flow |
| Pricing Rules | Weekend surcharge and advance discount |
| Role Access | Admin, provider, customer scopes |
| Notifications | Redis Pub/Sub event stream preview |
| API Console | Important backend routes |

---

## Project Structure

```txt
src/
  app/
    api/
      auth/
      bookings/
      docs/
      health/
      provider/
      reports/
      services/
    auth/
    globals.css
    layout.tsx
    page.tsx
  components/
    icons.tsx
  db/
    index.ts
    schema.ts
  lib/
    auth.ts
    availability.ts
    csv.ts
    env.ts
    errors.ts
    http.ts
    mock-dashboard.ts
    notifications.ts
    pricing.ts
    rate-limit.ts
    redis.ts
    validators.ts
scripts/
  notification-worker.ts
  seed.ts
drizzle/
  0000_initial.sql
```

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create `.env.local` from the example file:

```bash
cp .env.example .env.local
```

Set these values:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=require"
JWT_SECRET="replace-with-at-least-32-characters"
REDIS_URL="redis://localhost:6379"
```

Important: keep `DATABASE_URL` server-only. Do not expose it as `NEXT_PUBLIC_DATABASE_URL`.

### 3. Start Redis

```bash
docker compose up redis
```

### 4. Push schema to Neon

```bash
npm run db:push
```

### 5. Seed mock data

```bash
npm run seed
```

The seed script creates:

| Type | Data |
| --- | --- |
| Admin | Platform admin user |
| Providers | UrbanFix Pro, GlowHaus, QuickServe |
| Customers | Riya Mehta, Arjun Patel, Nisha Rao |
| Services | AC cleaning, home salon, appliance repair, move-out cleaning |
| Leaves | Provider leave dates |
| Bookings | Paid, pending, and failed payment examples |

### 6. Run development server

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
http://localhost:3000/auth
```

---

## Docker

```bash
docker compose up --build
```

Docker Compose starts:

| Service | Purpose |
| --- | --- |
| `api` | Next.js application |
| `redis` | Rate limiting and Pub/Sub |

Neon Postgres remains external through `DATABASE_URL`.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm run db:push` | Push Drizzle schema to Neon |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run seed` | Insert demo users, services, leaves, and bookings |
| `npm run worker:notifications` | Listen to Redis notification events |

---

## API Routes

### Auth

| Method | Route | Access |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | Authenticated |
| `POST` | `/api/auth/logout` | Public |

### Services

| Method | Route | Access |
| --- | --- | --- |
| `GET` | `/api/services` | Public |
| `POST` | `/api/services` | Provider, Admin |
| `GET` | `/api/services/:id` | Public |
| `PATCH` | `/api/services/:id` | Owner Provider, Admin |
| `DELETE` | `/api/services/:id` | Owner Provider, Admin |
| `GET` | `/api/services/:id/availability?date=YYYY-MM-DD` | Public |

### Provider Leaves

| Method | Route | Access |
| --- | --- | --- |
| `GET` | `/api/provider/leaves` | Provider, Admin |
| `POST` | `/api/provider/leaves` | Provider, Admin |
| `DELETE` | `/api/provider/leaves/:id` | Owner Provider, Admin |

### Bookings

| Method | Route | Access |
| --- | --- | --- |
| `GET` | `/api/bookings` | Role scoped |
| `POST` | `/api/bookings` | Customer, Admin |
| `GET` | `/api/bookings/:id` | Role scoped |
| `DELETE` | `/api/bookings/:id` | Role scoped |
| `POST` | `/api/bookings/:id/payment/retry` | Customer, Admin |

### Reports

| Method | Route | Access |
| --- | --- | --- |
| `GET` | `/api/reports/monthly-bookings?month=YYYY-MM` | Provider, Admin |

---

## Example Requests

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "AdminPass123!"
}
```

### Create Booking

```http
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "serviceId": "00000000-0000-0000-0000-000000000000",
  "startsAt": "2026-05-23T10:00:00.000Z"
}
```

### Full Slot Response

```json
{
  "error": "Requested slot is full",
  "details": {
    "nextAvailableSlot": "2026-05-23T12:30:00.000Z"
  }
}
```

---

## Verification

The project was checked with:

```bash
npm run lint
npm run typecheck
npm run build
```

All checks passed.

---

## Security Notes

- `.env.local` is ignored by Git.
- Neon credentials are kept on the server only.
- No database credentials are exposed to client-side code.
- Passwords are hashed with bcrypt.
- JWT is accepted through Bearer token or HTTP-only cookie.
- Redis rate limiting protects public and authenticated routes.

---

## Assignment Summary

This submission includes:

| Requirement | Status |
| --- | --- |
| Next.js backend | Complete |
| Drizzle ORM | Complete |
| Neon Postgres | Complete |
| JWT auth | Complete |
| Role authorization | Complete |
| Service management | Complete |
| Booking capacity rules | Complete |
| Provider leave dates | Complete |
| Dynamic pricing | Complete |
| Redis Pub/Sub notifications | Complete |
| Redis rate limiting | Complete |
| Payment retry flow | Complete |
| CSV export | Complete |
| Docker support | Complete |
| Dashboard UI | Complete |
| Mock seed data | Complete |
