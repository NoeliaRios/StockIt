# StockFlow

Multi-tenant SaaS inventory and sales management system for small food businesses.

## Tech Stack

- Backend: NestJS + Prisma + PostgreSQL
- Frontend: React + Vite + Zustand + TailwindCSS
- Shared: TypeScript monorepo with pnpm workspaces

## Requirements

- Node.js 20+
- pnpm
- Docker

## Setup

1. Copy env file:
   - `cp .env.example .env`
2. Install dependencies:
   - `pnpm install`
3. Start PostgreSQL:
   - `docker-compose up -d`
4. Generate Prisma client:
   - `pnpm db:generate`
5. Run migrations:
   - `pnpm db:migrate`
6. Seed data:
   - `pnpm db:seed`
7. Start backend + frontend:
   - `pnpm dev`

## Seed credentials

- Email: `admin@stockflow.local`
- Password: `admin123`

## Apps

- API: `http://localhost:3000`
- Web: `http://localhost:5173`

## API Endpoints

- `POST /auth/login`
- `GET /organizations/me`
- `POST /products`
- `GET /products`
- `POST /purchases`
- `GET /purchases`
- `POST /sales`
- `GET /sales`
- `GET /inventory/movements`
- `GET /inventory/alerts`
- `GET /reports/profit`
- `GET /reports/sales`

## Multi-tenant isolation

- JWT includes `userId`, `organizationId`, and `role`.
- Tenant-scoped controllers use `JwtAuthGuard` + `TenantGuard`.
- Services always filter by `organizationId`.
- Stock updates only happen through `InventoryService` and always run inside `prisma.$transaction`.