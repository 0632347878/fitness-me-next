# Mobile app (Expo / React Native) — rebuild plan

Workflow: `.codex/AGENT_WORKFLOW.md` / `.claude/AGENT_WORKFLOW.md` (multi-agent-workflow). Classification: **large** (cross-package, shared code, new design layer).
Architect plans read-only → senior implements one slice at a time → fresh architect reviews each slice.
Branch: `mobile-rebuild`. Old generated screens and UI kit were removed; `src/lib` (auth client) is kept.

## Rules for every mobile task (add to `apps/mobile/AGENTS.md`)
1. **The web app is the source of truth.** Every mobile screen names its web page and components and must match them in structure, copy, states and styles.
2. Colours and font families/weights come only from `@fitness-me/shared/tokens`. Sizes, spacing, radii and letter-spacing are copied 1:1 from the cited web CSS/TSX — no invented scales.
3. React Native has no `oklch()` — tokens are stored as hex/rgba, converted once from the web CSS/TSX (`globals.css`, `components/fm`).
4. Data access only through the shared API functions; no ad-hoc `fetch`/axios in screens.
5. One slice or screen per task. No unrelated refactors. Readable, formatted code (no one-line components).
6. Every screen covers loading, empty, error and (where relevant) offline states.

## Slices (each one = one senior task + architect review)

### 0. Platform setup and configs
- [x] `apps/mobile/AGENTS.md` with the rules above (keep the Expo-version note).
- [x] Expo config (`app.json` / `app.config.ts`): name, slug, bundle ids, scheme, orientation, dark UI, splash, icon.
- [x] Env: `EXPO_PUBLIC_API_URL` via `.env.example`; typed `env.ts`.
- [x] TS strict + path aliases; ESLint + Prettier aligned with web; `typecheck` and `lint` wired into turbo. (Prettier deferred — web has none.)
- [x] Metro config for the pnpm monorepo (watch `packages/shared`).
- [x] EAS `eas.json` profiles: development (dev client), preview, production.
- [x] Lockfile updated with pnpm 10.30.3 and committed; lint passes.
- [ ] Dev build launches on iOS/Android (needs the Mac).
- Done when: `pnpm --filter @fitness-me/mobile typecheck` and `lint` pass; dev build launches on iOS and Android with the placeholder screen.

### 1. Styles and tokens
- [x] `packages/shared/src/tokens.ts` (export `@fitness-me/shared/tokens`): dark + light palettes (same keys as web `T`, hex/rgba), category colours, font families/weights. No spacing/radius/type scales (web has none; values are copied 1:1 per component).
- [x] Mobile `ThemeProvider` + `useTheme()`: user toggle, default dark, in memory; does not follow the OS scheme.
- [x] Typecheck (shared, mobile) and lint pass; no hard-coded colours in `apps/mobile/src`.
- Done when: typecheck passes; no hard-coded colours in `apps/mobile/src` outside tokens.
- Pending: launch on device with the Expo dev server.

### 2. Fonts and primitives (markup kit)
- [x] Barlow Condensed (700/900) + DM Sans (300–600) via `expo-font`; splash waits for fonts.
- [x] Port `apps/web/src/components/fm` to RN: `FmBtn`, `FmBadge`, `AppHeader`, `FmPageLoader`, `FmEmpty`, icons, `FmText`, auth inputs. Same names and props as web where possible (`onClick` is `onPress`; `FmExercisePicker` deferred to 5.4). Architect review ✅ after fixes (`fix(mobile): slice 2 review fixes`). Pending: on-device check.
- [x] Hidden `/dev/kit` route rendering every primitive and state (dev builds only).
- Done when: every web `fm` primitive has an RN counterpart using only tokens; architect confirms parity against the web source.

Notes for slice 2: real `fm` exports are `T`, `CAT_COLOR`, `CAT_LABEL`, `Icon` (16 SVG: Home, Dumbbell, Search, Chart, Plus, Flame, Timer, ChevDown, Bolt, User, Pencil, Check, ChevLeft, ChevRight, PlusCircle, Calendar; `apps/web/src/components/fm/index.tsx:65-155`), `FmBadge`, `FmBtn`, `AppHeader`, `FmPageLoader`, `FmEmpty`, `FmExercisePicker`, `FmStyles` (`index.tsx:417`, CSS keyframes: no direct RN counterpart; reimplement the keyframes with Animated/Reanimated); inputs come from `features/auth/components/AuthPrimitives`. Needs `react-native-svg` and font packages; display weights 600→700, 800→900. Fonts need one loaded family name per weight (Android ignores `fontWeight` for custom fonts): map family+weight to the loaded names. Web also uses `font-weight: 650` (`ActiveWorkoutWidget.module.css:66`): decided, `fontFamilyFor` applies CSS font matching, so 650 resolves to DM Sans 600SemiBold. `FmBtn` icons take their colour from `FmColorContext` (web uses `currentColor`).

### 3. App shell and base layouts
- [x] Root `_layout.tsx`: providers (theme, fonts, React Query, auth, lang); splash until fonts + session are ready.
- [x] Route groups mirroring web: `(auth)` (centered layout like `app/(auth)/layout.tsx`) and `(app)` with a guard (no token → login; onboarding not complete → onboarding).
- [x] Bottom tab bar from `app/(app)/layout.tsx`: Home, Workouts, Programs, Exercises, Metrics + account button (settings sheet). Same icons, EN/RU labels, active state; safe-area aware.
- [x] `ScreenLayout`: safe area, `AppHeader`, scroll + pull-to-refresh, spacing copied from the web layout CSS; shared `LoadingState`, `EmptyState`, `ErrorState`.
- [x] Global slots: `ActiveWorkoutWidget` above the tab bar (wired in 5.4); AI coach entry behind a feature flag (stub: flag only, no screen yet).
- [x] Every tab routes to a placeholder built only from `ScreenLayout`.
- Done when: login → tabs → each placeholder → settings → logout works on a phone; typecheck + lint pass.
- Pending: on-device check (iOS/Android) of login → tabs → settings → logout.

Notes for slice 3: `lib/i18n.ts`, `config/feature-flags.json`, `lib/feature-flags.ts` and `lib/settings-context.tsx` are ported from web (commit `49f9b30`, header comments) and `lang-context` is in-memory; dedupe into shared and sync the language with `/users/me` in slice 4, after the presale merge. Guards are `Stack.Protected` in the root layout (`(auth)` when signed out; `(app)` when signed in and consent/onboarding gates pass); `lib/gates.ts` stubs return ok, so the onboarding/consent gate is a stub (consent: slice 4; onboarding: 5.2). Signed out always redirects to `/login`. Status bar is set manually from `useTheme().theme` (`expo-status-bar` + `expo-system-ui`), `userInterfaceStyle` stays "dark"; `(auth)` is always dark. Gaps: no backdrop blur on the account sheet, no Danger zone (account deletion) in the sheet, legal links in the sheet are commented out until web legal pages exist, login/register are placeholders until 5.1. After `npx expo start` once on the Mac, re-run typecheck (typed routes).

### 4. API integration
- [x] Move types + request functions from `apps/web/src/features/*/*.api.ts` into `packages/shared` behind an injected HTTP client (web: axios + storage; mobile: SecureStore + refresh, reusing `src/lib`). (Done in slices 4.1–4.4; payments, ai-coach and the waitlist stay web-only by design, see `docs/plan/mobile-slice-4-api.md`.)
- [x] Shared React Query keys; delete `apps/mobile/src/lib/fitness-api.ts`. (Keys: `@fitness-me/shared/query-keys`; web call sites still spell the same values as literals until the optional slice 4.5.)
- Done when: web and mobile typecheck; web login, dashboard and set logging still work.

Notes for slice 4: web types are canonical over the stale `packages/shared/src/api.ts`; keep `ExerciseCategory` importable by `packages/shared/src/tokens.ts` when replacing `api.ts`; keep web sessionStorage + PWA localStorage token behaviour; validate web with `tsc -p apps/web` and `pnpm --filter web build`. React is aligned: `pnpm-workspace.yaml` `overrides` pin `react`/`react-dom` to 19.2.3 (Expo SDK 57 / RN 0.86 requirement) and `apps/web` declares the same; the Metro `react` pin stays as belt-and-braces. When merging the presale branch, keep the overrides and the web react/react-dom 19.2.3 pins (resolve lockfile conflicts by regenerating with `pnpm install --lockfile-only`).

### 5. Pages (one per task, in this order)
Note for 5.4: `FmExercisePicker` (+ `MuscleChip`, bucket helpers, `lib/transliterate.ts`) is ported here, not in slice 2; decide the RN Modal/bottom-sheet dropdown approach then.

| # | Mobile route | Web reference |
|---|---|---|
| 5.1 [ ] | `(auth)/login`, `(auth)/register` | `app/(auth)/login`, `register`, `features/auth` |
| 5.2 [ ] | `onboarding` | `app/onboarding`, `features/onboarding` |
| 5.3 [ ] | dashboard | `app/(app)/dashboard`, `features/dashboard` |
| 5.4 [ ] | workouts list | `app/(app)/workouts`, `WorkoutHistoryCard`, `ActiveWorkoutWidget`, `FmExercisePicker` |
| 5.5 [ ] | `workouts/[id]` set logger | `SetLogger`, `ExerciseGroupBlock`, `NoteModal`, `AlternativeDrawer` |
| 5.6 [ ] | exercises | `app/(app)/exercises`, `features/exercises` |
| 5.7 [ ] | programs | `app/(app)/programs`, `features/programs`, `features/plans` |
| 5.8 [ ] | metrics | `app/(app)/metrics`, `features/metrics` |
| 5.9 [ ] | settings + EN/RU | `features/settings`, `lib/lang-context.tsx` |
| 5.10 | AI coach (paid) | `features/ai-coach` — last |

Note for 5.1 (code done, device check pending): RHF + zod forms ported 1:1 from `features/auth` (`useLogin`/`useRegister` wrap `useAuth()`; route guard redirects). After register the guard lands on the dashboard until 5.2 adds onboarding (TODO in `useRegister`). Empty optional name bug fixed in `registerSchema` (empty or blank name = not provided; also fixes web). Android back on register step 2 leaves the screen (as web history does).

Note for 5.2–5.9 (code done 2026-12-26, device check pending): differences from web are commented in the code. The main ones: only `workouts/[id]` has a set logger, the picker loads the whole catalogue, the weekly chart is counted from the workouts, Finish saves typed sets, Russian text uses the system font (our fonts have no Cyrillic).

Page brief: route, web reference files, API functions, states to cover.
Done when: structure, copy and states match the referenced web components; all states work against the backend; typecheck + lint; checked on a real phone in a dev build.

### 6. Release
- [ ] App icon/splash from brand assets; store metadata.
- [ ] iOS TestFlight + Google Play internal testing via EAS Submit.

## Open decisions
- [ ] Keep the `react-native-web` build, or iOS/Android only?
- [x] Light theme in v1: both themes, user toggle, default dark.
- [x] Brand: Repwise (bundle ID `online.repwise.app`); package scope `@fitness-me/*` stays.
- [ ] Push notifications / offline logging — v1 or later?
