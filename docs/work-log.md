# Repwise frontend work log

## 2027-01-01 — Web deploys: one lockfile, pinned pnpm, no tamagui

- Cause: the old `apps/web/pnpm-lock.yaml` (v6) made Vercel use pnpm 8, which ignored the root v9 lockfile and resolved about 1,370 packages on every deploy (27.5 s of about 69 s). Production also ran unlocked versions (axios 1.23.0, lockfile 1.19.0).
- Change: that lockfile is deleted, `vercel.json` installs with pnpm 10.30.3 and `--frozen-lockfile`, unused `tamagui` and `@tamagui/config` are removed from web. Root lockfile: 1314 to 1168 packages, none added or changed version.
- Checks in a scratch copy: the Vercel install command, web `next build`, mobile `tsc`, 286 mobile tests.
- Review: fresh architect; file changes correct. Finding, reproduced: installing over the pnpm 8 `node_modules` keeps the old versions in `apps/web/node_modules`. THE FIRST DEPLOY MUST RUN WITHOUT THE VERCEL BUILD CACHE.
- Audit: the lockfile would have moved production axios from 1.23.0 back to 1.19.0 (known vulnerabilities), so axios is now `^1.23.0` (follow-redirects 1.16.3). Checks repeated in a clean copy. Still open, already on production: advisories for next 16.2.4 and next-auth beta.31, some critical.
- Released: `5eb08d3` on production without the old build cache (`3w30bv9wp`, 65 s until live, pnpm 10.30.3, lockfile used). `VERCEL_FORCE_NO_BUILD_CACHE` removed afterwards. `vercel redeploy` also skips the cache, so the cached timing comes from the next push.
- Not checked: signed-in screens and charts on production.

## 2027-01-01 — Presale: new first screen

- Hero copy: "A program that fits you. / Every set logged.", new subtitle, and an "AI coach coming" line in accent colour. Audience and founding paragraphs removed with their content keys and CSS. Badge, buttons, note and the `presale-checkout` logic are unchanged. OpenGraph sentence updated to match.
- Preview card replaced: program header, active squat with four load tiles and volume, four upcoming exercises. Same 1800 ms timer, starts at 3 of 4, still under reduced motion. Resting tilt softened; chips and progress bar removed. Nothing below the hero changed.
- Checks: web `tsc --noEmit` and `next build` in a scratch copy. Google Fonts is blocked there, so the build used the same families from `@fontsource` through `next/font/local` (scratch only). Headless Chromium at 360 and 1280 px, dark and light: no horizontal overflow, card height stays 580 px through all timer states, tile fill stays between label and number, card and hero paragraph text meets 4.5:1 (24 px+: 3:1) with the sticky bar and nav hidden at 360 dark. Only console error: 404 for `/_vercel/insights/script.js` (local server).
- Review: fresh architect, approved, no findings.
- Not done: eslint (web has no ESLint setup), `graphify update` (no CLI), visual look at screenshots, a real phone, the flag-on copy, production.

## 2026-12-28 — en-content: gate passed

- Critic: accepted (local branch `fix/en-content`, nothing pushed). Not checked: production, a real phone, the AI coach.
- Release: web first, then backend, then a new APK. Do not hand out APK 1.0.1: after the backend release it shows programs in English to Russian users.
- Found, not part of this task: an exercise swapped in today's plan is lost when the workout starts (kept only in `TodayWorkoutPage` state).

## 2026-12-28 — en-content: fixes after review of the web slices

- H1: the focused search field on `/exercises` took the clear button's rule and collapsed; its own focus rule is back.
- M1: Russian words find exercises in the web pickers again (`lib/exercise-search.ts`; е matches ё). Narrower synonyms than before, to cut noise. Mobile and the server search of `/exercises` are not covered (backlog).
- M2: set numbers come from the highest used number, saved sets go into the cache at once, and the log button waits for the refetch. A slow or failed refetch, or removing a row, no longer overwrites sets.
- L1: a failed profile request shows Retry / Log out instead of sending the user to onboarding; an open screen stays.
- L3: Programs keep the old language on screen until the new one arrives.
- Checks: `tsc`, `pnpm build`; headless Chromium, production build, local API: server sets kept after delayed and failed refetch and after remove + add; forced 500 on the profile; EN journey has no Cyrillic; `/exercises` search focused at 390 and 1280 px. Picker with 933 rows: жим 147, грудь 47, трицепс 46, подъем 96, штанга 67, спина 68, икры 23.
- Review of these fixes: approved. After it, one change: the log button no longer waits for the session refetch (saved sets are already in the cache).

## 2026-12-28 — en-content: program texts by language on web (D)

- Web sends `lang` on programs, recommendations, my program, profile, plans, today and the AI coach's profile request; `lang` is last in those query keys. Server texts replace `localizeProgram` and `templateNameRu` on web (mobile unchanged).
- Shared API takes an optional `{ lang }` object, so mobile can still pass the functions as `queryFn`; without it no `params` are sent.
- After a mutation, copies cached for the other language are dropped (`lib/refresh-query.ts`). Found in the live run: a stale `en` profile from before onboarding sent a Russian user to onboarding on switching to EN.
- Checks: web `tsc`, `pnpm build`, mobile `tsc`, 286 mobile tests. Headless Chromium 390 px, production build, local API. EN: no Cyrillic in text, placeholders, aria-labels, titles, alt or input values on onboarding (8 steps), dashboard with today's plan, swap drawer, Programs (For me, All, after choosing) and picker (933 rows and no results). RU: Russian program texts; EN↔RU updates the open dashboard and Programs screen. No program, plan or profile request without `lang`.
- Not checked: AI coach route (not run). Fixed English labels on Programs and today's plan stay English in RU. Release order: WEB FIRST, then backend. Production backend `b8357ba` ignores `?lang=`, so until the backend release programs stay Russian for everyone, as today.

## 2026-12-28 — en-content: full catalogue in the web picker (B2)

- The picker asked for one page of 100 out of 933. `getAllExercises` now loads page 1, then the rest, for both callers (`/workouts` and the set logger). One failed page fails the whole list: the picker shows an error with Retry, and "Loading…" while it waits. No API change. Unused `useAllExercises` replaced by `usePickerExercises`.
- Checks: `tsc`, `pnpm build`. Headless Chromium at 390×844, production build, local API: 933 rows, open 23–33 ms, keystroke 11–16 ms (first and clear up to 35 ms); with 4× CPU throttling open 82–121 ms, keystroke up to 18 ms (first and clear up to 114 ms). Search finds the last exercise by EN and RU name. A forced 500 on page 5 showed the error and no rows; Retry loaded 933.
- Not checked: a real phone.

## 2026-12-28 — en-content: web picker texts (B1) and guided progress (B3)

- B1, exercise picker language: the empty text was already fixed in `7317760`. Still wrong with RU: category pills, category badges and muscle chips in the picker, the whole swap drawer (`AlternativeDrawer`) and the header / not-found text of `/workouts/[id]` were English. Now they follow the language.
- B3, guided progress: the page reads `["workout", id]`, but logging and finishing invalidated only `["workouts"]`. Progress stayed `0/2`, and logging the same exercise again reused set numbers and overwrote logged sets. Both now invalidate the session; history reset clears it.
- Checks: `tsc --noEmit` (web has no lint or test script). Headless Chromium, local API (existing backend build) and DB: bug reproduced before the fix, gone after (`CHECK`, sets 1–4 kept); history reset on an open session shows "not found"; picker, search and drawer in EN (no Cyrillic in the open picker) and RU. Local test users `web-b1-*` / `web-b3-*@example.com` were created.
- Still English in RU (not in this task): today's plan card, category labels on Exercises and history, muscle and mechanic values in the drawer; mobile picker categories and muscle chips.

## 2026-12-27 — Android APK 1.0.1 and the Russian text bug

- Mobile pages pushed: `fa500ef`. Distribution by direct link, no stores (user's decision).
- APK 1.0.1 (versionCode 2) built locally and signed with our own key, 60 MB, production API. Unused storage and overlay permissions removed, larger touch area on the password toggle. These follow-up changes are not committed yet.
- Checks: 282 Jest tests, `tsc`. Android 16 emulator, debug build + local API: registration, onboarding, guided workout, measurement, date picker, exercise search, RU + light theme, start without a connection and retry. Release APK: updates over 1.0.0, starts, production answers a wrong password. Not checked: a real phone, iPhone, a successful production login from the app.
- Bug (user): Russian text in the English version. Cause: all 7 program templates are Russian-only in the backend seed (`packages/database/prisma/seed.ts`) and `/programs` has no language. Confirmed on the local database; production needs a login to check. The scan found one more case: the web exercise picker's empty message follows the typed letters, not the language. Tickets are on the board, nothing is fixed yet.

## 2026-12-26 — Mobile 5.2–5.9: all pages

- Onboarding, dashboard, today's plan with exercise swap, workouts, set logger, exercises, programs, metrics, history reset, saved language and theme, EN/RU. AI coach and payments are not on mobile.
- Fix: requests without a body no longer send a JSON `Content-Type`; Fastify answered 400, so a plan could not be created from the app.
- Review: fresh architect, approve with fixes; all 13 findings fixed (set numbers could overwrite logged sets, two loggers for one session, previous account's cache after sign-in, Android keyboard, sheet height, app remount on profile refetch, and smaller ones). The fixes were checked by Primary, not reviewed again.
- Checks: `tsc`, lint, 282 Jest tests, iOS and Android bundles, full journey at 390 px in headless Chromium against the local API (register to second login, EN/RU, dark/light).
- Not checked: a real phone or emulator, keyboard and back button on a device, the production API from the app.
- Web follow-ups: picker loads 100 of ~930 exercises, `weeklyActivity` is never sent by the API, guided progress does not refresh after logging.

## 2026-12-26 — Presale buttons lead to the waitlist while checkout is off

- New flag `presale-checkout` (off): hero, plan and sticky buttons go to the waitlist form with the picked plan (`source` = `repwise-presale-<plan>`). No registration, no checkout request. Copy, FAQ and page title say checkout is not open yet. Flag on restores the old behaviour; checkout errors now scroll into view.
- Review: fresh architect, approve with fixes; FAQ copy and the "picked" line after signup fixed.
- Checks: `next build`; headless Chromium, desktop, phone and logged-in: every button focuses the email field with no payment or register request; after signup the confirmation is focused.

## 2026-12-26 — Waitlist form calls the API directly

- The form posts to `${NEXT_PUBLIC_API_URL}/waitlist`; the `/api/waitlist` Next route is removed, so the API's per-visitor limit sees real IPs. A 429 shows "Too many tries — wait a minute and try again."
- Checks: `next build`; headless Chromium at 5 widths + reduced motion; signup success and failure against the local API.
- Pending: review, push after the backend (user's OK).

## 2026-12-26 — Presale landing: motion effects, real waitlist storage

- Waitlist: `/api/waitlist` now stores the address through the backend (`POST /waitlist`, table `WaitlistEntry`) and returns 502 when it is not saved, so the form shows an error instead of a false "You're on the list". `WAITLIST_WEBHOOK_URL` is no longer used. **Release order: backend first**, otherwise the form always shows the error.
- Landing: drifting colour background, word-by-word headline, tilting live set-logger preview (replaces the ticker), marquee, scroll reveals, pointer spotlight, drawn icons, rotating border on the founding card, scroll progress, smooth FAQ. No new dependencies (`landing-motion.ts` + CSS). Reduced motion and no-JS show the complete static page.
- Fix: the founding card button was grey (`.priceCta` overrode `.priceCtaMain`); now accent.
- Checks: `tsc`, `next build`; headless Chromium at 1440/1280/768/390/360, dark + light, and reduced motion: no horizontal overflow, no unrevealed blocks, no page errors (only the local 404 for Vercel Analytics); form success and failure paths. Not checked: real devices, Safari, Firefox.
- Review: fresh architect, approve with fixes. Fixed: FAQ transition now off under reduced motion; pointer leave cancels the pending tilt frame; unused `data-glow` removed. Rebuilt and rechecked by Primary.
- Follow-up: pause control for the marquee and preview (WCAG 2.2.2).
- Released: `879b706`, live 20:51 EET. Live check on desktop + phone: no errors or overflow, CLS 0, LCP ~2 s. Not verified: a real signup saved on production.

## 2026-12-26 — Web deploy: shared API (slice 4.1–4.4)

- Pushed `main` `b0d4da1..7d52b6a` with the user's OK; new build live on repwise.online by 18:23 EET.
- Checks: new `/presale` CSS served, 10 routes return 200, API `/health` 200, CORS preflight OK for the web origin. Not checked on production: login and logged-in flows.

## 2026-12-26 — Mobile slice 4: API integration

Plan: `docs/plan/mobile-slice-4-api.md`.

- [x] 4.1 Shared HTTP contract, API modules, query keys, contract test — architect approved (review + fix verification), committed
- [x] 4.2 Web: dashboard, workouts, exercises, metrics via shared — architect approved the code, docs finding F1 fixed and checked; `next build` and browser smoke passed; committed
- [x] 4.3 Web: auth, programs, plans, users via shared — architect approved (no findings); `next build` and browser smoke passed; committed
- [x] 4.4 Mobile: fetch adapter, auth via shared, delete `fitness-api.ts` — architect approved (no findings), committed
- [ ] 4.5 (optional) Web call sites use `queryKeys`

4.1 delivered: `packages/shared/src/{http.ts,api/*,query-keys.ts}` and `./api`, `./http`, `./query-keys` exports; `src/api.ts` removed. Additive: no web/mobile call sites use it yet. `queryKeys` leaves out `["payments","status"]` (payments stays web-only).
Checks: shared `tsc`, mobile `tsc` / jest 200/200 (68 existing + 132 new) / lint, web `tsc --noEmit` pass; one-off web-vs-shared type and signature parity on TS 5.9 clean; `graphify update .` ran. `next build` not run (dev server on :3100 in use).
Decisions (deviations from the plan's "copied exactly"):
- `auth.logout(options?: { accessToken?: string })` adds an optional parameter and a conditional `Authorization` header, because mobile clears tokens before the background logout (`apps/mobile/src/lib/auth-context.tsx:57-65`). `logout()` with no arguments sends the same request as web.
- Auth names are `auth.register/login/getMe/logout`; 4.3 will alias `registerApi/loginApi/getMeApi/logoutApi` in web.
- The unused `apps/mobile/src/lib/fitness-api.ts` now takes the new type shapes (`DashboardStats.recentWorkouts: RecentWorkout[]`, wider `Exercise`) until it is deleted in 4.4.

4.4 delivered: `apps/mobile/src/lib/api-client.ts` exports `http: HttpClient` (the old `api()` is now the internal `request`); new `lib/api.ts` (`createApi(http)`); `auth-context.tsx` uses `api.auth.*`; `lib/fitness-api.ts` deleted. 204 and empty bodies now resolve to `null` (was `undefined` for 204, a parse error for an empty 200). `mockApi` in `src/test/helpers.tsx` now provides `text()`. New `lib/__tests__/api-client.test.ts`.
Checks: mobile `tsc` / jest 224/224 (68 flow + 132 contract + 24 adapter) / lint, shared `tsc` pass; `graphify update .` ran. No web or `packages/shared/src` changes. No device run.

4.2 delivered: new `apps/web/src/lib/api.ts` (`createApi` over the axios `apiClient`; `api-client.ts` not edited); the dashboard, workouts, exercises and metrics `*.api.ts` are now re-exports with the same names and types; no call-site edits. Docs updated (`AGENTS.md`, web and mobile `AGENTS.md`, `docs/ARCHITECTURE.md`). Not committed. Review F1: `apps/web/AGENTS.md` and `docs/ARCHITECTURE.md` no longer say every feature uses the shared API; `lib/api.ts` types its argument as `HttpRequest` (web `tsc --noEmit` pass).

4.2 verified by Primary (2026-12-26): `next build` (production Turbopack, with its TypeScript step) passes and resolves `@fitness-me/shared/api`; Turbopack dev compiled `/dashboard`, `/workouts`, `/exercises`, `/metrics`. Headless Chromium smoke against the local API, recording the requests the app sends: 12/12 (Bearer on `GET /dashboard/stats`, `/workouts`, `/workouts/active`, `/exercises?page=1&limit=20&lang=en`, `/exercises/filter-options`, `/metrics`; `POST /metrics` from the form stored; a broken access token gives one `POST /auth/refresh` and the retried request; no refresh token redirects to `/login?next=%2Fdashboard`; no page errors) and the workout flow 7/7 (freestyle `POST /workouts`, `POST /workouts/:id/sets` with the logged set, `PATCH …/notes`, `PATCH …/finish`; the backend shows the finished workout with its set and note). Hard loads of `/workouts/[id]` and `/metrics` log no server errors. Not covered: `/exercises/:id/alternatives` from the UI (covered by the architect's wire-parity run), a device, and a dev-server crash seen once while compiling `/metrics` (no error printed; not reproduced after a restart).
Checks: web `tsc --noEmit`, shared `tsc`, mobile `tsc` / jest 224/224 pass; `graphify update .` ran. One-off parity run (HEAD modules vs new ones on the real `apiClient` with a recording adapter): 25 calls, same method, URL, body, headers and result. `next build` not run (dev server on :3100 serves the Stripe E2E).

4.3 delivered: `features/{auth,programs,plans}/*.api.ts` are re-exports with the same names and types (auth aliased to `registerApi/loginApi/getMeApi/logoutApi`); `lib/lang-context.tsx` uses `api.users.getMe/updateMe`. No call-site, `api-client.ts`, auth hook or `packages/shared` edits. Docs updated (`AGENTS.md`, `apps/web/AGENTS.md`, `docs/ARCHITECTURE.md`); ticked "Shared React Query keys; delete fitness-api.ts" in `docs/plan/mobile-rn-plan.md`.
Decisions: no shared-vs-web shape gaps. There is no web users feature, so no `users.api.ts` was added. Web logout still only clears tokens (`(app)/layout.tsx`) and does not call `/auth/logout`; `logoutApi` stays exported and unused.
Checks: web `tsc --noEmit`, shared `tsc`, mobile `tsc` / jest 224/224 pass; `graphify update .` ran. One-off parity run (HEAD vs new on the real `apiClient` with its interceptors and a recording adapter, no network): 106 comparisons over success, null, empty body, 500 and 401-without-refresh-token, 0 differences (requests, headers, results, errors, redirects, export names, language state). Web lint not run: ESLint 9 finds no flat config in `apps/web`. `next build` not run.

4.3 verified by Primary (2026-12-26): `next build` passes (`/login` and `/register` stay server-rendered on demand, as before). Headless Chromium smoke against the local API: 17/17 — register via the form → `/onboarding`, tokens saved; the wizard sends `GET /programs/recommend?experienceLevel=…&sport=…&daysPerWeek=…`, `PATCH /users/me/profile`, `POST /programs/me {templateId}`, `POST /plans/generate` and lands on `/dashboard`; `/workouts` loads `GET /plans/me/today` and the guided start `POST /plans/me/start-today` opens the session; the language switch sends `PATCH /users/me {lang:"ru"}` and survives a reload (`GET /users/me`, Russian UI), then back to EN; logout clears both tokens and goes to `/login` with no `/auth/logout` call (as before); login with `?next=%2Fmetrics` returns to `/metrics` and the next `GET /metrics` uses the new token; a broken access token gives one `POST /auth/refresh` and the requests retried; no page errors. Extra checks for the architect: a wrong password gets 401, shows "Invalid credentials", sends no refresh and stays on `/login?next=%2Fmetrics`; with a broken access token on `/dashboard`, one refresh runs first and `GET /auth/me` goes out once, already with the new token, and returns 200 (single-flight queueing in the unchanged `api-client.ts`). Two first-run failures were test-script issues (a selector matching 6 elements, a wait ending before a client-side request), fixed in the script. Not covered: a device; the `/auth/logout` revocation question (web never called it).

## 2026-12-26 — Fix: presale landing CSS resets override class spacing

- `PresaleLanding.module.css`: the margin/padding reset is now `.page :where(h1, h2, h3, p, ul)` (single-class specificity), so the class rules declared after it apply. It was zeroing more than the two reported: `.heroFounding`, `.sectionTitle`, `.sectionLead`, `.featuresGrid`, `.pricingNote`, `.refundTitle`, `.builderTitle`, `.faqAnswer`, `.waitlistDone`, `.waitlistError`. `.page ul { list-style: none }` unchanged.
- Checks: `tsc --noEmit` and `pnpm build` pass; `next start` + headless Chrome, `/presale` before/after at 1440px and 390px, computed spacing now matches the CSS; dark and light (after) look correct; `graphify update .` ran (no graph topology change).
- Not checked in a browser: open FAQ answer padding visually, `.waitlistDone` / `.waitlistError` states. Architect approved; committed.

## 2026-12-26 — Review fixes after presale merge

- Width: removed the `body` 640px clamp; new `.app-column` class on the app shell and auth layout. Presale pages are full width; onboarding was already capped at 480px; fixed elements were never bound to the body clamp.
- Checkout errors: 503 → waitlist, 409 → already owned, 404 and everything else → generic. On a failed checkout the button always recovers; it returns quietly only when tokens are gone (api-client is redirecting to login). A request retried after refresh that 401s again shows the generic error (architect F1).
- Expired session on `/login` or `/register`: tokens are cleared and the page stays, so `next` survives and nothing reloads.
- `onboarding/page.tsx` and `ai-coach.api.ts` use `getAccessToken()`; no `sessionStorage` outside `lib/auth-storage.ts`. Auth docs in both `AGENTS.md` files and the `apps/web/AGENTS.md` providers line corrected; `.app-column` documented (F2).
- Checks: `tsc --noEmit` and `pnpm build` pass; `next start` + headless Chrome at 1440px: `/presale` full width, `/login` 640px column, `/presale/success` centred; `graphify update .` ok. No web test setup.
- Review: senior-implementation → architect (approve with fixes F1, F2) → senior → architect verification: **approved**, ready to ship.
- Not verified in a browser: retried-401 and 401/503/404/409 responses, logged-in app shell and onboarding, mobile widths, light theme.
- Follow-ups: landing CSS resets (`.page p` / `.page h2` override `.heroFounding` padding and `.sectionTitle` margin); keep the plan when the session expires mid-checkout; auth pages in the 640px column on desktop (product decision).
- Push to `main` (deploys web) waits for the user's OK.

## 2026-12-26 — Trunk-based: `mobile-rebuild` + presale merged into `main`

- Decision (user): work in `main`, hide unfinished work behind feature flags; feature branches retired.
- `mobile-rebuild` fast-forwarded into `main` (39 commits). `feat/presale-checkout` merged (`4583a52`). Conflicts: `useLogin`, `useRegister`, `api-client` — kept `main`'s `auth-storage` (PWA session restore) and added the presale `next` redirect / `redirectToLogin()`; `work-log.md` — both sides kept.
- `payments.api.ts`: `hasToken()` uses `getAccessToken()` (PWA restored session); `classifyCheckoutError` treats 404 as `unavailable` so the CTA falls back to the waitlist when the API has no payments module (`8349500`).
- Checks: web `tsc` + `next build` pass; mobile `tsc` pass, jest 68/68, `expo lint` clean. `node_modules` reinstalled for pnpm 10.30.3.
- Pushed `main` (`8349500`); old branches pushed as backups.
- Process gap: done by Primary without the AGENT_WORKFLOW large/risky flow (no architect plan/review, no Graphify). Fresh architect review of `4583a52` + `8349500` (2026-12-26): **approved**, no hunks lost (blob comparison across base/parents), `safe-next` round-trip verified. Findings (low): `globals.css` `body { max-width: 640px }` from PWA commit now clamps `/presale` (designed up to 1120px); 404 → "unavailable" can hide misrouting now that the API is deployed; `redirectToLogin()` drops `next` on auth pages; generic error flashes before 401 redirect; raw `sessionStorage` in `onboarding/page.tsx` and `ai-coach.api.ts`; AGENTS.md auth docs stale; Graphify index stale (Dec 18).
- [x] Review fixes — see the entry above (approved 2026-12-26)
- Remaining: landing copy OK + visual check 360/390/768/1280; `WAITLIST_WEBHOOK_URL` not set (signups only logged); delete `../fitness-me-next-presale` clone (uncommitted `pnpm-lock.yaml` only).

## 2026-12-19 — Presale: VAT note — branch `feat/presale-checkout`

- Pricing note now ends with "Prices include VAT where applicable." (`PRICING.note` in `features/marketing/content.ts`, EN only). Matches backend Stripe Tax setup (tax-inclusive prices).
- Check: tsc via temp tsconfig, only the known `@fitness-me/shared/auth` shim error.

## 2026-12-19 — Presale P3: Stripe Checkout web integration — branch `feat/presale-checkout`

Scope: web only. Backend contract (branch `feat/stripe-checkout`): `POST /payments/checkout {plan}` -> `{url}` (409 already owned, 503 disabled), `GET /payments/status`. Access is granted only by the Stripe webhook; the web app shows state, no gating. Account required before checkout. No Stripe secret/price ID in the web app.

Delivered
- `features/payments/payments.api.ts` (`createCheckout`, `getPaymentStatus`, error classifier); called only when a token exists.
- Landing CTAs: logged out -> `/register?next=/presale?plan=<plan>#pricing`; logged in -> checkout -> Stripe. Button/loading state, 409 ("already have this plan" + app link), 503 (waitlist), generic retry. `?plan=` auto-starts once (param stripped from URL), shows "Redirecting to checkout…". `?checkout=cancel` -> dismissible notice. bfcache `pageshow` resets loading state.
- `next` support in login/register (`lib/safe-next.ts`: same-origin relative only, rejects `//`, `/\`, absolute, control chars); login<->register links keep `next`.
- Removed `NEXT_PUBLIC_STRIPE_FOUNDING_LINK` (Payment Link path) and all TODO(P3). RELEASE GATE: P3 is implemented; landing + checkout still ship together (and need the backend deployed with Stripe env).
- `/presale/success` (noindex): never trusts the query string; polls `/payments/status` every 2s for 30s; PAID founding / ACTIVE monthly -> success + button to `/dashboard`; timeout -> "activation taking longer" with re-check; logged out -> login with `next`.
- Plan badge ("Founding member" / "PRO") in AccountPopup header from `/payments/status` (display only).
- `.env.example`: note that Stripe keys live only on the backend.

Checks
- tsc via temp tsconfig: only the 2 known shim errors (`@vercel/analytics/next`, `@fitness-me/shared/auth`).
- grep: no `NEXT_PUBLIC_STRIPE`, no `sk_`/`whsec_`/`price_` in `apps/web/src`.
- Pending (needs Mac + Stripe test mode): end-to-end flows, visual check dark/light at 360/390/768/1280.

Follow-ups / risks
- Expired access+refresh token during checkout hits the api-client 401 handler -> `/login` without `next`.
- Existing user landing on /register while logged in is not redirected (unchanged behaviour).

## 2026-12-19 — Presale landing redesign (P1) — branch `feat/presale-checkout`

Scope: web only, no payment changes. Founding Payment Link behaviour untouched; monthly CTA is a placeholder until P3.

Delivered
- New typed copy `features/marketing/content.ts`; rewritten `PresaleLanding.tsx` and `.module.css`; updated `app/presale/page.tsx` metadata/OG. Brand already "Repwise" on this branch.
- Sections: nav, hero, stylised product preview (labelled illustration, slot for real screenshots in `public/presale/`), today vs next (from code: logging, library, programs, metrics shipped; mobile in progress; AI coach coming, flag off), pricing ($49 one-time / $9 per month), refund, FAQ (`<details>`), builder, waitlist, footer, sticky mobile CTA.
- Founding CTA behaviour unchanged (Payment Link env or waitlist). Monthly CTA is a placeholder to the waitlist until P3 (must not reuse the $49 link).
- Checks: tsc via temp tsconfig (apps/web has no resolvable node_modules in this clone) shows no errors in changed files; only pre-existing missing-module errors elsewhere. No web lint script. No new colour literals (only existing `#0d0d12` for text on accent).
- Pending (user): visual checks at 360/390/768/1280, dark and light; real screenshots; P3 payments.

## 2026-12-19 — Presale P1 review fixes (follow-up to b295f36)

RELEASE GATE: P3 implemented (account -> Stripe Checkout); landing + checkout ship together (user decision), with the backend deployed and Stripe configured.

Delivered
- Copy: removed false RPE-logging claim (SetLogger shows target RPE; rest shown on TodayWorkoutPage); body metrics copy now bodyweight/body fat/muscle mass (metrics.api.ts).
- Light theme (`html[data-theme="light"]`, set in theme-context/layout): heroBadge, previewTag, highlighted eyebrow, waitlistDone/Error text use `--fm-text-primary`; accent/success/danger kept on borders. Tokens only.
- `rw-flip` keyframes moved into the module CSS; `<FmStyles/>` removed (nothing else on the page used it).
- Weight 800 -> 900 (Barlow loads 700/900); nav CTA is now "See pricing" -> `#pricing`; refund line merged into `PRICING.note` under the price buttons.
- Left as is (awaiting user): audience line, "iOS and Android", "Best value", "science-backed".
- Pending: visual check dark/light at 360/390/768/1280; contrast not measured with a tool.

## 2026-12-19 — Presale P3 review fixes — branch `feat/presale-checkout`

Delivered
- Branding (release blocker): applied web `src` part of `7d61a89` (auth layout, AI coach prompt, globals.css) as a separate commit; no FitMe/Fit Me left in `apps/web/src`.
- api-client 401 handler: expired session now goes to `/login?next=<path+search>` (via `withNext`); no `next` when already on `/login` or `/register`.
- Success page: timeout copy no longer claims payment ("If you completed payment, activation can take a minute..."); page title "Repwise — checkout".
- Polling: per-run `alive` flag, so StrictMode does not run two chains.
- `activePurchase`: most recently created entitling purchase wins (was always FOUNDING).
- i18n RU badge: "Основатель" (PRO kept).
- `safeNextPath`: also requires same-origin when `window` exists.
- Checks: tsc via temp tsconfig, only the 2 known shim errors; no `NEXT_PUBLIC_STRIPE`/`sk_`/`whsec_` in `apps/web/src`.
- Pending: manual run of expired-session flow and StrictMode double-poll check in dev.

## 2026-12-06 — Agent workflow alignment

- Installed Anna's reusable Codex workflow, architect review skill, senior implementation skill, and role adapters.
- Connected the root agent guide to the workflow and corrected guidance for the web and Expo mobile apps, workspace commands, and Next.js version.
- Validation: Anna workflow `check.sh --provider codex` passed for both fitness repositories. No application behavior was changed or tested.
- Remaining: frontend package scripts do not include a web lint, typecheck, or test command; add validation gates when their scope is defined.

## 2026-12-08 — Workflow and Graphify refresh

- Synced the current Anna Agentic Workflow, architect-review skill, senior-implementation skill, and Codex role adapters.
- Built a local code-only Graphify index at `graphify-out/graph.json`: 922 nodes and 2,022 edges; no LLM extraction was used.
- Added the graph path and refresh commands to `AGENTS.md`.
- Validation: Anna workflow `check.sh --provider codex` passed and a focused Graphify query returned the onboarding/program assignment call path.
- Remaining: one exercise Lottie JSON source was not classified successfully; application code indexing completed.

## 2026-12-18 — Mobile rebuild kickoff (branch `mobile-rebuild`)

- Reviewed the previous `apps/mobile` attempt (commit `54d6ae7`): Expo project, but screens were rewritten from scratch, used an ad-hoc UI kit instead of `components/fm`, duplicated the API layer, missed onboarding/programs/settings/AI coach, and skipped the workflow (no plan, review or log entry).
- Removed the generated screens, UI kit, constants and template hooks; kept the Expo project, configs and `src/lib` (auth client). Added a placeholder root layout and index route; updated `tsconfig.json` includes.
- Added the rebuild plan `docs/plan/mobile-rn-plan.md`: 0 platform setup and configs → 1 styles and tokens → 2 fonts and primitives → 3 app shell and base layouts → 4 API integration → 5 pages one by one → 6 release. Copy in Obsidian: `Startup/fitness-app/mobile-implementation`.
- Workflow: shared repo moved/renamed locally to `work/multi-agent-workflow`; Claude Code adapter synced (`CLAUDE.md`, `.claude/`); `check.sh --provider both` passes.
- Committed pending WIP (web PWA, auth storage, mobile auth client) separately; ignored `.DS_Store`, `.claude/settings.local.json`, `graphify-out/`.
- Refreshed Graphify (code-only): 827 nodes, 1,665 edges; removed files no longer in the graph.
- Validation: mobile `tsc --noEmit` passes. No runtime check on device yet.
- Remaining: GitHub repo rename of the workflow repo and remote URL update; open decisions in the plan (web build, light theme in v1, push/offline). Next: slice 0 — platform setup and configs.

## 2026-12-18 — Mobile slice 0: platform setup and configs

- `apps/mobile/AGENTS.md`: project rules (web is source of truth, tokens only, shared API, one slice per task), commands, EAS profiles; Expo v57 docs note kept.
- `app.json`: iOS `bundleIdentifier` `com.fitme.mobile`, phones only, dark background `#0d0d12` for app and Android adaptive icon. Icons/splash still Expo template (slice 6).
- Env: typed `src/lib/env.ts` (`EXPO_PUBLIC_API_URL`, default `https://api.repwise.online`); `api-client.ts` reads it; `.env.example` documents simulator/emulator/device URLs.
- ESLint flat config (`eslint-config-expo/flat`); added `eslint`, `eslint-config-expo`, `expo-dev-client` to `package.json`. Prettier not added — the web app has none yet.
- Metro: default Expo monorepo detection (pnpm hoisted); documented in `metro.config.js`.
- EAS: `base` env + `development` (dev client), `preview`, `production` (autoIncrement, remote versions), `android-apk` kept.
- Removed Expo template leftovers: README, `reset-project` script, template images and tab icons; `/ios` and `/android` were already gitignored (a duplicate block was added, removed in review fixes).
- Validation: `tsc --noEmit` passes; `expo config --type public` resolves. Not run: `pnpm install`, `lint`, dev build on device (need the Mac).
- Remaining: run `pnpm install` on the Mac, then `pnpm --filter @fitness-me/mobile lint` and a dev build on iOS/Android.

## 2026-12-18 — Mobile slice 0 — review fixes

- Plan: ticked finished slice 0 items (Prettier noted as deferred); added an open item to run `pnpm install`, commit `pnpm-lock.yaml`, lint and dev build on the Mac.
- `README-FITME.md`: removed stale "Implemented routes" section.
- `.gitignore`: removed duplicate `/ios` `/android` block.
- `env.ts`: empty or whitespace `EXPO_PUBLIC_API_URL` now falls back to the default.
- `tsconfig.json`: `include` now covers all `src/**/*.ts(x)`.
- Deleted unreferenced `src/global.css` (grep found no references).
- Validation: `tsc --noEmit -p apps/mobile` passes. Not run: `pnpm install`, lint, dev build (need the Mac).

## 2026-12-18 — Mobile slice 0: lockfile and lint

- Regenerated `pnpm-lock.yaml` with the pinned pnpm 10.30.3 (`install --lockfile-only`, lockfile v9). A local install with an older pnpm had rewritten it to v6; that version was discarded.
- Ignored nested `node_modules/` (e.g. `packages/shared/node_modules`).
- Validation: `eslint` on `apps/mobile` passes (exit 0); `tsc --noEmit` passes. Peer warning (pre-existing): `@react-native/metro-config` 0.87.0 vs 0.86.2 expected under `apps/web`.
- Remaining: on the Mac, re-run `pnpm install` with pnpm 10.30.3 (`corepack enable`) so `node_modules` matches the lockfile; dev build on iOS/Android.

## 2026-12-18 — Mobile slice 1: styles and tokens

- `packages/shared/src/tokens.ts` (export `@fitness-me/shared/tokens`): dark/light palettes with the same keys as web `T`, category colours, constants (on-accent, gradient end, placeholder), font families/weights and display weight fallback. oklch values converted to sRGB hex (per-channel clipping; independently re-verified); each value cites its web source line. No spacing/radius/type scales.
- Mobile `src/theme`: `ThemeProvider`/`useTheme` (user toggle, default dark, in memory, no OS scheme), `letterSpacing(em, fontSize)`; root layout wraps the stack and sets content background; placeholder screen uses theme colours.
- Docs: rule 2 reworded in `apps/mobile/AGENTS.md` and the plan; plan slice 1 updated and notes for slices 2-4 added.
- Validation: `tsc --noEmit` passes for `packages/shared` and `apps/mobile`; mobile eslint passes; no colour literals in `apps/mobile/src`; `apps/web` untouched.
- Pending: Expo dev server on a device/simulator.

## 2026-12-18 — Mobile slice 1 — review fixes

- Plan: slice 2 notes now list 16 icons and `FmStyles`, plus the per-weight font family note (and web `font-weight: 650`); slice 3 notes the status bar / `userInterfaceStyle` decision and spacing copied from web layout CSS; slice 4 notes keeping `ExerciseCategory` importable by `tokens.ts`.
- Open decisions: light theme ticked (both themes, user toggle, default dark); brand ticked (Repwise, bundle ID `online.repwise.app`, scope `@fitness-me/*` stays).
- Rule 3 reworded in `apps/mobile/AGENTS.md` and the plan.
- Docs only; no code checks needed.

## 2026-12-18 — Brand rename FitMe → Repwise

- Brand is Repwise everywhere (matches web metadata). `app.json`: name `Repwise`, slug/scheme `repwise`, iOS bundle ID and Android package `online.repwise.app`. The bundle ID is new: use it for the first EAS/store setup. Not published to any store. An internal sideloaded APK `FitMe-1.0.0.apk` (`com.fitme.mobile`, see backend `worklog.md`) exists; it will not upgrade in place to `online.repwise.app` — uninstall it before installing Repwise builds.
- Renamed `apps/mobile/README-FITME.md` → `README.md`; updated mobile placeholder text, web auth layout (title, `REPWISE` wordmark), AI coach prompt name, CSS comments and docs (AGENTS, design, styleguide, plan, improvements).
- Unchanged on purpose: `@fitness-me/*` scope, package/repo names, import paths, past work-log entries, `fitnessme` local DB name in `docs/ARCHITECTURE.md` (connection string, not a brand mention).
- Validation: tsc passes for shared, mobile and web; mobile eslint passes; final grep for `fitme|fit me` only hits work-log lines.

## 2026-12-18 — End of day summary

- Done: old mobile UI removed; workflow connected for Codex + Claude Code; slice 0 (platform setup) built, reviewed, fixes verified; lockfile regenerated with pnpm 10.30.3, lint passes; slice 1 (tokens + theme provider) built and approved; slice 1 doc fixes; brand renamed FitMe → Repwise (mobile + web, bundle ID `online.repwise.app`).
- Process from slice 1 on: architect plans/reviews on Opus, senior-implementation builds on Sonnet, fresh architect reviews each change.
- Pending: architect review of `6a2e1ba` + `7d61a89` (running at end of day); `pnpm install` on the Mac with pnpm 10.30.3; first dev build on a device.
- Open questions: rename local DB `fitnessme` in `docs/ARCHITECTURE.md`; check the longer REPWISE auth logo on narrow screens; design-file references renamed to "Repwise …" may point to files that are not in the repo.
- Next: slice 2 — fonts and primitives.

## 2026-12-19 — Review fixes for brand rename

- Restored the real archived design-file names (`FitMe Auth/Dashboard/Exercise Logger.html`, added in `1a2ed21`, removed in `8748257`) in `AGENTS.md`, `apps/web/AGENTS.md`, `docs/design/DESIGN.md`, with recovery commands; AGENTS now say the live web code is the source of truth.
- Corrected the rename entry (sideloaded `com.fitme.mobile` APK exists; no in-place upgrade) and the grep claim; plan note fixes (FmStyles wording, Icon line range).
- Docs only; no code checks needed.

## 2026-12-19 — Mobile slice 2: fonts and primitives (code done, awaiting device check and review)

- [x] deps, tokens (`a6905c3`)
- [x] fonts + splash: `theme/fonts.ts` (`fontAssets`, `fontFamilyFor` with CSS font matching), `theme/color.ts` (`withAlpha`), root `_layout.tsx` holds the splash until fonts load or fail.
- [x] `FmText`/`fmFont`, `Icon` (16 SVG, path strings diffed against web)
- [x] `FmSpinner`, `FmBtn`, `FmBadge`
- [x] `AppHeader`, `FmPageLoader`, `FmEmpty`, `constants`, barrel (`components/fm/index.ts`)
- [x] `features/auth/components/AuthPrimitives.tsx` (`FInput`, `FButton`, `GhostButton`, `Logo`, always dark palette)
- [x] `/dev/kit` (dev only) + link on the index screen
- [x] docs
- Checks: tsc mobile + shared, eslint, no colour literals, no `fontWeight` outside fonts/FmText, no root `@expo-google-fonts` imports, `apps/web` untouched.
- Pending: dev-client rebuild (react-native-svg native module), visual check on a device (avatar gradient/ring, fonts, spinner), architect parity review.

## 2026-12-19 — Slice 2 review fixes

- `FmBadge`: removed `alignSelf: "flex-start"` (web badge is inline-flex; the parent decides). Only call sites are in `/dev/kit` inside a row-wrap with `alignItems: center`, so nothing stretches.
- `FmBtn`: children are flattened through Fragments (recursive helper over `Children.toArray`), so strings inside Fragments get `FmText`.
- `theme/fonts.ts`: `familyByWeight` is typed from `fontWeights` tokens (tsc fails on a mismatch) and `fontFamilyFor` throws if a family is missing.
- `AuthPrimitives`: eye glyph `lineHeight: 16` (= font size, web `line-height: 1`); `FButton` loading renders no Text when `loadingLabel` is empty.
- Typed routes: `.expo/types` is generated only by `expo start`, so it could not be produced here. Run `npx expo start` once on the Mac, then re-run `tsc` in `apps/mobile` (typed `href`s are not checked until then).
- Checks: tsc mobile + shared, eslint `src`, colour-literal grep all clean.

## 2026-12-20 — Mobile slice 3: app shell and base layouts (code done, awaiting device check and review)

- Delivered: copies of i18n / feature flags / settings and in-memory lang context; tokens `backdrop`, `panelShadow`; `query-client`; `auth-context` `signedIn`/`hasToken`; root layout with providers, splash gate (fonts + auth ready), status bar, `Stack.Protected` guards, `lib/gates.ts` stubs; `/` redirect; `(auth)` always-dark layout + login/register placeholders; `(app)` Tabs with custom `TabBar`, `AccountSheet` (+ `SegmentedControl`), `ActiveWorkoutSlot` stub, AI coach TODO; `ScreenLayout` + `states`; five placeholder tabs; dev kit demos.
- Checks: tsc shared passes; tsc mobile shows only typed-route errors (`/login`, `/register`, `/dashboard`: `.expo/types` is generated by `npx expo start`) and missing `react-native-svg` / font modules (this sandbox has no mobile `node_modules`); eslint not runnable here (broken pnpm symlinks); colour-literal grep clean outside tokens; `apps/web` untouched.
- Notes: web `providers.tsx` QueryClient defaults are at lines 18-23 (brief said 79-96). `ErrorState` has an optional `icon` (default Bolt; web icon set has no alert glyph).
- Next: run `npx expo start` once, re-run typecheck and lint on the Mac, then the device checklist; architect review.

## 2026-12-20 — Mobile slice 3: review fixes

- Auth: splash no longer waits on `/auth/me` (ready right after the token read; `/auth/me` runs in the background). Logout clears the query cache and tokens, flips `hasToken`, then fires `/auth/logout` in the background with the captured token.
- `ScreenLayout`: padding 16/20/20 and default gap 16 (web dashboard css 85,88); workouts/exercises pass `gap={14}`.
- `AccountSheet` resets `progress` on close; `gates.ts` TODO about the index redirect loop; web line citations fixed in `TabBar` and root layout.
- Plan doc: stubs marked, pending on-device check, Danger zone in Gaps.

## 2026-12-20 — Mobile: single React copy in Metro

- Bug: `Invalid hook call ... more than one copy of React` on device. Cause: hoisted pnpm; web pins react 19.2.4, mobile 19.2.3, so root `react` is 19.2.4 (used by hoisted `react-native`) and `apps/mobile/node_modules/react` is 19.2.3 (used by app code).
- Fix: `apps/mobile/metro.config.js` `resolveRequest` forces `react` and `react/*` to resolve from `apps/mobile`. `apps/mobile` has no `react-dom`, so only `react` is pinned. No version or lockfile changes.
- Retest on the Mac: `cd apps/mobile && npx expo start -c` (clears the Metro cache).

## 2026-12-20 — Single React version across web and mobile

- Bug persisted after the Metro pin: `Cannot read properties of null (reading 'useEffect')` (second React copy still loaded outside Metro's resolver, e.g. web/SSR path).
- Fix: Expo SDK 57 `bundledNativeModules.json` requires react/react-dom 19.2.3 (RN 0.86.2 matches). Added `overrides` (react, react-dom = 19.2.3) to `pnpm-workspace.yaml` (pnpm 10 location), set `apps/web` to react/react-dom 19.2.3 (Next 16.2.4 peer is `^19.0.0`), regenerated `pnpm-lock.yaml` (v9.0; one `react@19.2.3`, one `react-dom@19.2.3`).
- Kept the Metro `resolveRequest` pin as belt-and-braces; comment updated.
- Mac: `rm -rf node_modules apps/*/node_modules packages/*/node_modules && npx pnpm@10.30.3 install`, then `cd apps/mobile && npx expo start -c`.
- Merging the presale branch: keep the overrides and web 19.2.3.

## 2026-12-20 — Mobile slice 5.1: login and register (code done, awaiting device check and review)

- Delivered: `LoginForm`, `RegisterForm` (2 steps, `PasswordStrength`, `StepDots`) ported 1:1 from `apps/web/src/features/auth` (copy, CSS values cited in comments); RHF + `zodResolver(loginSchema | registerSchema)` from `@fitness-me/shared/auth`; `useLogin`/`useRegister` (`useMutation` over `useAuth()`, no router push, guard redirects); `authError.apiErrorMessage`; `ApiError` (`status`, `serverMessage`) in `api-client.ts` (message unchanged); `fmConstants.strengthStrong`; `FInput` gained `ref`, `returnKeyType`, `onSubmitEditing`, `submitBehavior`, `textContentType`, `autoCapitalize`, polite live region on the error text; `(auth)/_layout` wraps the ScrollView in `KeyboardAvoidingView` (iOS padding) with `keyboardDismissMode="on-drag"`; routes render the forms.
- Autofill/keyboard: email `email`/`username`, password `current-password`/`password`, register name `name`/words caps, new password `new-password`/`newPassword`; return keys chain name → email → continue, password → confirm → submit; login email → password → submit.
- Possible web bug (ported as is, verify on web): empty optional name (`""`) fails `min(2)` in `registerSchema`, so step 1 cannot be passed with the name left blank.
- Not ported: 0.3s colour/width transitions on strength bars, check dots and step dots.
- After register the guard lands on the dashboard until 5.2 (`TODO(5.2)` in `useRegister`).
- Checks: tsc mobile + shared pass; eslint not runnable here (unrs-resolver native binding is darwin-only), manual hooks check clean; colour-literal grep clean; `apps/web` untouched; copy-string script against the web files found no differences.
- Pending: device check (iOS/Android), architect parity review; if register errors do not update under the React Compiler, add `"use no memo"` to `RegisterForm`.

## 2026-12-20 — Mobile slice 5.1: review fixes

- `(auth)/_layout`: `KeyboardAvoidingView behavior="padding"` on both platforms (Android is edge-to-edge in Expo 57, the window does not resize); dropped the `Platform` import; cited the Expo keyboard-handling guide.
- Login/Register: one guarded `onSubmit` (`if (!isPending) void submit()`) used by the button and the return key, so the return key cannot double-submit.
- Accessibility: `announceForAccessibility(apiError)` on error change (iOS ignores live regions); back controls on register step 2 labelled "Back" (`GhostButton` gained optional `accessibilityLabel`); removed `lineHeight: 9` from the `PasswordStrength` check mark to avoid clipping.
- Plan: 5.1 unticked until the device check passes.
- Separate task (not fixed here): the shared `registerSchema` optional-name bug, where an empty name fails `min(2)`, blocks step 1 and needs a fix in `packages/shared`.
- Checks: tsc mobile + shared, manual hooks check, colour-literal grep (see commit). Device check still pending.

## 2026-12-20 — Mobile runtime audit fixes

- Audit findings fixed: H3 register blocked by an empty optional name; H2 web not runnable; M1 silent network/storage errors; L1-L3 AccountSheet/gitignore; H1 run DX.
- H3: `registerSchema.name` is `string().trim().optional().transform(v => v || undefined).pipe(string().min(2).max(100).optional())` (same messages). Empty or blank name becomes `undefined`, so `register` never sends `name: ""`. A `z.preprocess` variant made the input type `unknown` and broke RHF/zodResolver typing in mobile, hence the pipe. Affects web `RegisterForm` too (bug fix); input/output types unchanged (`name?: string`).
- H2: `lib/token-storage.ts` (SecureStore) and `token-storage.web.ts` (localStorage, SSR-guarded); `api-client.ts` and `auth-context.tsx` use only these. Web is a dev convenience, not a target.
- M1: `env.ts` logs the API URL once in `__DEV__`; `apiErrorMessage` appends `: <err.message>` for non-`ApiError` errors in `__DEV__` only.
- L1/L2: `AccountSheet` uses `progress.set(...)`; Modal gets `navigationBarTranslucent`. L3: `/ios` and `/android` were already ignored in `apps/mobile/.gitignore`; no change.
- H1: scripts `start:go`, `start:dev`; README "Running" section (Expo Go vs dev build, backend selection, `-c` after env changes).
- Checks: tsc mobile, shared, web (auth feature, /tmp tsconfig) pass; zod runtime check of the name cases; colour-literal grep; manual hooks check. Not verified: on-device behaviour, web bundle in a browser, eslint.

## 2026-12-20 — Mobile flow tests (Jest + expo-router testing library)

- Goal: catch launch/flow regressions before running the app. Added `jest-expo` (~57.0.6), `jest` 29, `@testing-library/react-native` 13.3 (matches expo-router's own dev dependency; v14 needs `test-renderer`), `react-test-renderer` 19.2.3, `@react-native/jest-preset` ^0.86.3 (peer of jest-expo), `@types/jest`, `@types/node`. Lockfile stays v9.0, `overrides` unchanged. Run `pnpm install` after pulling.
- Config: `apps/mobile/jest.config.js` (projects `jest-expo/ios` + `jest-expo/android`, `@/*` mapping, setup file), `babel.config.js` (`babel-preset-expo`; the jest-expo platform presets need a babel config or Flow in `@react-native/jest-preset` fails to parse), `test` / `test:watch` scripts, `test` task in `turbo.json`, `src/test/types.d.ts` (TS 6 does not auto-load `@types/*`; typings for `toHavePathname`).
- Setup (`src/test/setup.ts`): in-memory SecureStore, `useFonts` loaded, splash screen, system UI, status bar, safe-area jest mock, `react-native-worklets` mock (without it expo-router's reanimated mock silently becomes `{}` and `AccountSheet` crashes on `useSharedValue`). Helpers (`src/test/helpers.tsx`): route-table `fetch` mock with call log, token seed/inspect, `renderApp`.
- Tests (34 per platform, 68 total): cold start x5 (no tokens, stored token, refresh-token only, `/auth/me` offline, `/auth/me` 500); login x6 (empty submit, 401 banner, network-down copy, success + stored tokens, double submit while pending incl. keyboard "go", link to register and back); register x9 (empty name to step 2, invalid email, 1-letter name, back, mismatch, 409 banner, success without `name`/`confirmPassword`, name sent when given, link to login); shell x11 (5 tabs + Account, each of 5 tabs, sheet open/close, RU labels, theme toggle, logout with server call, logout when the server call fails); unauthorized x2 (me 401 + refresh 401 returns to login with tokens cleared, refresh success keeps the session); `/dev/kit` x1.
- Results: `pnpm --filter @fitness-me/mobile test` 68/68 pass (about 10 s warm, about 22 s cold per platform project); `tsc -p apps/mobile` and `-p packages/shared` pass; `eslint src` 0 errors and 0 warnings; `expo export` ios/android/web still succeed with the new `babel.config.js`. Sensitivity check: making `registerSchema.name` required again fails the register tests.
- Note: two presses in the same tick (before React re-renders) can still send two login requests, because the guard reads `isPending` from the render closure. Real taps are separate events with a render in between, so the test presses once, waits, then presses the disabled button and the keyboard "go" key. No app change made.
- Not covered: real device behaviour, native module linking, onboarding/consent gates (still stubs), data screens (placeholders).
