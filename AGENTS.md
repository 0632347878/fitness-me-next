# Repwise Next – Agent Guide

Before planning, implementation, or review, read and follow `.codex/AGENT_WORKFLOW.md`.
Map the architect role to `architect_review` and the senior implementation role to `senior_implementation` when delegation is available and authorized by the active session.
Use only confirmed requirements. Keep assumptions explicit and preserve pre-existing work.

For web-specific rules see `apps/web/AGENTS.md`; for Expo-specific rules see `apps/mobile/AGENTS.md`.
After implementation, append a dated summary of changes, checks, and remaining limitations to `docs/work-log.md`.

## Graphify

- Code graph: `graphify-out/graph.json`
- Refresh after source changes: `graphify update .`
- Rebuild without LLM calls: `graphify extract . --code-only --no-cluster`

## Architecture Overview

**Monorepo** (pnpm + Turborepo): `apps/web/` and `apps/mobile/` share code in `packages/shared/`.
**Backend** lives in a separate repo `fitness-app-backend/` (NestJS + Prisma + Postgres), running on `http://localhost:3001` by default (`NEXT_PUBLIC_API_URL`).  
Full architecture: `docs/ARCHITECTURE.md` · Roadmap: `docs/PLAN.md`

```
fitness-me-next/
  apps/web/          ← Next.js 16 App Router (React 19, Tailwind 4)
  apps/mobile/       ← Expo 57 / React Native
  packages/shared/   ← shared types, schemas, HTTP contract, API functions and query keys
  docs/              ← architecture, design specs, roadmap
  src/index.ts       ← monorepo root stub (not the app entry)
```

## Developer Workflows

Run the workspace commands from the repository root:

```bash
# Development
pnpm dev            # starts workspace development tasks

# Build
pnpm build          # workspace build tasks
pnpm typecheck      # workspace typecheck tasks
pnpm lint           # workspace lint tasks

# Focus a command with pnpm --filter web or pnpm --filter @fitness-me/mobile.
# Mobile has jest tests: pnpm --filter @fitness-me/mobile test
# Web has no test script; do not report web tests as passing.
```

## Frontend Structure (`apps/web/src/`)

| Directory | Purpose |
|-----------|---------|
| `app/(auth)/` | Public routes: `/login`, `/register` |
| `app/(app)/` | Authenticated shell with client-side auth guard (`layout.tsx` → redirects to `/login` if `getAccessToken()` from `lib/auth-storage.ts` finds no token) |
| `features/<name>/` | Feature slice: owns `<name>.api.ts`, `components/`, `hooks/`, `index.ts` |
| `components/fm/` | **Primary** design-system primitives (`FmBtn`, `FmBadge`, `AppHeader`, `Icon.*`, `FmStyles`, `T.*` tokens) |
| `components/ui/` | Legacy generic UI – prefer `fm/` for new screens |
| `lib/api-client.ts` | Axios instance; auto-injects `Bearer` token from `getAccessToken()` (`lib/auth-storage.ts`) |
| `lib/api.ts` | Shared API functions bound to `apiClient` |
| `lib/providers.tsx` | TanStack Query (`staleTime: 60_000, retry: 1`) + `LangProvider` |
| `lib/lang-context.tsx` | EN/RU language toggle; persisted via `PATCH /users/me { lang }` |

## Key Conventions

**API calls**: endpoint functions and their types live in `packages/shared/src/api/<domain>.ts`, written against the `HttpClient` contract (`packages/shared/src/http.ts`). Web runs them through `lib/api.ts` (`api = createApi(http)` over the axios `apiClient`); the feature's `*.api.ts` re-exports them. Add or change an endpoint in shared, not in the app.

```ts
// Pattern: thin re-export in features/metrics/metrics.api.ts
import { api } from "@/lib/api";

export type { BodyMetric } from "@fitness-me/shared/api";

export const { getMetrics, logMetric } = api.metrics;
```

Web uses the shared API for auth, dashboard, workouts, exercises, metrics, programs and plans, and `lib/lang-context.tsx` calls `api.users.*` directly (there is no users feature). Web-only: payments (`apiClient`), ai-coach (Next route) and the marketing waitlist; `/auth/refresh` stays inside `lib/api-client.ts`. Web logout only clears tokens and does not call `/auth/logout`.

**Auth**: tokens are read and written through `lib/auth-storage.ts` (`sessionStorage` `accessToken`/`refreshToken`; installed PWAs also persist them to `localStorage` and restore the session). No NextAuth session is used for API calls – the custom axios interceptor handles it. `next-auth` is present but scoped to OAuth flows.

**Styling**: Tailwind 4 + inline style for design tokens (`T.*` from `components/fm/index.tsx`). Use `T.bg`, `T.accent`, `T.textPrimary`, etc. directly — do **not** invent new colour values.  
Fonts: `Barlow Condensed` (headings, uppercase) via `--font-barlow-condensed`, `DM Sans` (body) via `--font-dm-sans`.

**Forms**: `react-hook-form` + `@hookform/resolvers/zod`. Schema definitions in `features/<name>/<name>.schemas.ts`.

## Design Specs

Consult the relevant spec before building or styling a screen. The HTML specs are archived (removed from the tree; recover from git), and the live web code is the source of truth:
- `docs/design/Auth Screens.md`
- `docs/design/FitMe Dashboard.html` (removed in 8748257; recover with `git show 1a2ed21:"docs/design/FitMe Dashboard.html"`)
- `docs/design/FitMe Exercise Logger.html` (removed in 8748257; recover with `git show 1a2ed21:"docs/design/FitMe Exercise Logger.html"`)
- `docs/design/DESIGN.md`

## Screens Status

| Screen | Status |
|--------|--------|
| Login / Register | ✅ complete |
| Dashboard / Workouts | ✅ complete |
| Exercises | ✅ complete |
| Metrics | ✅ complete |
| Account / Settings popup | ✅ complete (`features/settings/`) |
