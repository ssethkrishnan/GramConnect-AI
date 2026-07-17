# GramConnect Admin Portal (Phase 1)

Next.js 14 (App Router, TypeScript, Tailwind) admin portal for panchayat officials
and supervisors: complaint dashboard, notice review/publish, asset register, budget
import/approval, and audit log - consuming the [backend](../backend) API.

## Getting started

```bash
cp .env.local.example .env.local   # points at the backend, defaults to localhost:3000
npm install
npm run dev
```

Requires the backend running (`../backend`, see its README) and at least one
`panchayats` row + a `roles` row for `panchayat_official` (see backend's role
seed) so an OTP login can be issued.

## How auth works

The JWT issued by the backend is stored in an **httpOnly** cookie set by
`app/api/auth/verify-otp/route.ts` - it is never exposed to browser JS.

- Server Components (every page under `app/(dashboard)`) call the backend
  directly via `lib/api.ts#apiFetch`, which reads the cookie server-side.
- Client Components that need to trigger a mutation (acknowledge a complaint,
  publish a notice, approve a budget import, …) call
  `app/api/backend/[...path]/route.ts`, a generic authenticated proxy that
  attaches the cookie's JWT and forwards to the backend. This keeps the token
  server-only while still letting client-side forms submit actions.
- `middleware.ts` redirects any request without the session cookie to `/login`.

## Pages

| Route | Purpose |
|---|---|
| `/login` | Two-step OTP login (phone + panchayat code, then OTP) |
| `/dashboard` | Complaint status summary, asset/notice counts, budget status |
| `/complaints`, `/complaints/[id]` | Panchayat-wide complaint list/filter, detail + timeline + acknowledge/assign/close |
| `/notices`, `/notices/new` | Review queue (all statuses) + create/publish |
| `/assets` | Register + list pilot assets |
| `/budget` | Import history, submit a new import, approve & publish |
| `/audit` | Audit event search |

## Backend endpoints this depends on

A few endpoints didn't exist on the backend until this portal needed them and
were added alongside it: `GET /admin/complaints`, `GET /admin/complaints/:id`,
`GET /admin/complaints/summary`, `GET /admin/notices`, `GET /budget-imports`.
See the backend's git history for details.

## What's stubbed

- Budget import takes pre-parsed JSON rows (see backend README) - the import
  form's textarea is the interim "controlled template" until a CSV/XLSX
  parser is wired in front of it.
- Asset registration has no map picker yet - lat/lng are typed in directly.
- Complaint assignment takes a raw worker user ID - swap for a worker picker
  once the identity module exposes a "list workers in panchayat" endpoint.

## Build

```bash
npm run build
```
