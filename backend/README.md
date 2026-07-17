# GramConnect Backend (Phase 1)

NestJS modular monolith implementing the Phase 1 Digital Governance MVP described in
`../docs/phase1-plan.md` (or the plan shared with you): citizen registration/OTP login,
notices, complaints & work orders, field-worker offline sync endpoints, asset/GIS
register, budget transparency, and audit logging - scoped to pilot Panchayat tenants.

## Stack

NestJS + TypeScript, PostgreSQL (PostGIS-ready) via TypeORM, JWT auth over mobile OTP,
Swagger/OpenAPI, class-validator, Throttler for rate limiting.

## Getting started

```bash
cp .env.example .env
docker compose up -d          # Postgres (PostGIS) + Redis
npm install
npm run start:dev
```

API docs: `http://localhost:3000/api/v1/docs`
Health check: `GET /api/v1/health` (no auth)

`synchronize` is only enabled when `NODE_ENV=development` (see
`src/config/typeorm.config.ts`) so local dev auto-creates tables from
entities. For staging/production, generate and run migrations instead:

```bash
npm run migration:generate -- src/database/migrations/InitSchema
npm run migration:run
```

## Seeding roles

`roles` must contain a row per `RoleCode` (`src/common/enums/role.enum.ts`) before
OTP login can assign the default `citizen` role to a new user. Seed this manually
or via a migration before first use.

## Module map

| Module | Path | Plan section |
|---|---|---|
| Identity & auth | `src/modules/identity` | 4 - Identity and tenancy |
| Citizens | `src/modules/citizens` | 5 - citizen_profiles, households, addresses |
| Complaints | `src/modules/complaints` | 4 - Complaint and work management |
| Work orders | `src/modules/work-orders` | 7 - Worker app, offline sync |
| Notices | `src/modules/notices` | 4 - Notice and notification management |
| Assets | `src/modules/assets` | 4 - Asset and GIS module |
| Budget | `src/modules/budget` | 4 - Budget transparency module |
| Audit | `src/modules/audit` | 5 - audit_events, data_exports, approval_requests |

## Tenancy and RBAC

- Every business entity extends `common/entities/base.entity.ts`
  (`id, panchayat_id, created_at, created_by, updated_at, updated_by, status`).
- All reads/writes go through `common/services/tenant-scoped.service.ts`, which
  filters every query by `panchayatId` - see `src/common/services/tenant-scoped.service.spec.ts`
  for the isolation test required by plan section 5.
- `JwtAuthGuard` + `RolesGuard` are registered globally in `AppModule`; use
  `@Public()` to exempt a route (OTP endpoints, public budget dashboard) and
  `@Roles(RoleCode.X, ...)` to restrict one.
- `AuditModule` is `@Global()`; `AuditLogInterceptor` records every mutating
  request (`POST/PATCH/PUT/DELETE`) automatically, and services also write
  explicit events for sensitive actions (login, emergency notices).

## What's stubbed, not implemented

- SMS/push delivery (`AuthService.requestOtp`, notices) - logs and returns the
  OTP in non-production instead of calling a provider.
- CSV/XLSX parsing for budget imports - the import endpoint accepts pre-parsed
  JSON rows; add a parser (`csv-parse` / `xlsx`) in front of it before pilot launch.
- Object storage upload - complaint/asset media entities store a `storageKey`;
  wire actual S3-compatible upload/signed URLs before go-live.
- PostGIS geometry - asset/complaint locations use decimal lat/lng columns for
  now; swap to `geography(Point,4326)` + spatial indexes via a migration when
  radius/boundary queries are needed.

## Testing

```bash
npm test          # unit tests (includes tenant isolation test)
npm run test:e2e  # requires Postgres reachable per .env
```

## Docker

```bash
docker build -t gramconnect-backend .
```
