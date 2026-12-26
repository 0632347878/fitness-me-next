# Mobile slice 4 — API integration (architect plan, 2026-12-26)

Classification: large (packages/shared + web + mobile, auth/session request paths). For web this is a pure refactor: identical requests, errors and query keys.

## Design
- `@fitness-me/shared` keeps shipping TS source (no build step, no runtime deps; must compile on TS 5.9 (web) and 6.0 (shared/mobile)).
- New: `src/http.ts` (`HttpClient { request<T>({method, path, params?, body?, headers?}) }`), `src/api/{auth,dashboard,workouts,exercises,metrics,programs,plans,users}.ts` + `api/index.ts` (`createApi(http)`, factories per domain, web names/signatures/paths/bodies copied exactly), `src/query-keys.ts` (same values web uses today). Delete `src/api.ts` (keep exporting `ExerciseCategory`). Exports: `./api`, `./http`, `./query-keys`.
- Errors: shared never inspects errors; web rejects with `AxiosError` (unchanged), mobile with its `ApiError`.
- Web adapter `apps/web/src/lib/api.ts` wraps the existing axios `apiClient` (interceptors, refresh, `redirectToLogin` unchanged; `api-client.ts` not edited). Feature `*.api.ts` become thin re-exports with the same names.
- Mobile adapter: `apps/mobile/src/lib/api-client.ts` exports `http`; query string via `encodeURIComponent` (skip null/undefined, keep ""), JSON body only when defined, 204/empty → `null`. `apps/mobile/src/lib/fitness-api.ts` (unused) deleted.
- Stays web-only: `payments.api.ts`, `ai-coach.api.ts` (Next route), marketing/waitlist.

## Slices (one commit each; worklog line; `graphify update .`; board card)
- **4.1** Shared contract, API modules, query keys — additive; contract test with a recording HttpClient + query-key test (mobile jest). Safe to ship alone.
- **4.2** Web adapter; dashboard, workouts, exercises, metrics via shared — no call-site edits; manual smoke vs local backend (requests identical in DevTools). Safe alone after smoke.
- **4.3** Web: auth, programs, plans, users (+ `lang-context`) via shared — login/refresh/next/onboarding/lang smoke; fresh architect review.
- **4.4** Mobile fetch adapter, auth via shared, delete `fitness-api.ts` — 68 flow tests + adapter tests; fresh architect review. Depends only on 4.1.
- **4.5** (optional) Web call sites use `queryKeys` — identical values.

Checks: S = shared typecheck; W = web `tsc --noEmit` + `next build`; M = mobile typecheck + test + lint.
Done when 4.1–4.4 committed, web + mobile typecheck, web login/dashboard/set-logging smoke passes.

## Risks
Web has no tests (parity = contract test + same axios instance + manual smoke, needs backend :3001); empty/null bodies on mobile (verify in 5.3); no "improvements" during the move; TS 5.9 vs 6.0.

## Open decisions (user)
- A. Slice 3 note puts i18n/feature-flags/settings-context dedupe + `/users/me` lang sync into slice 4 — recommend a separate card after 4.4.
- B. `gates.ts` TODO: read `consent.required` from `/users/me` — no web/backend evidence; confirm or drop.
- C. 4.5 now or later (≈10 web files, no behaviour change).
