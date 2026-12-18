# Mobile app (Expo / React Native) — rebuild plan

Workflow: `.codex/AGENT_WORKFLOW.md` (multi-agent-workflow). Classification: **large** (cross-package, shared code, new design layer).
Architect plans read-only → senior implements one slice at a time → fresh architect reviews each slice.

## Why the current `apps/mobile` failed
- Screens were rewritten from scratch (one-line, minified JSX) instead of ported from `apps/web/src/features/*`.
- Own mini design kit (`components/ui.tsx`, `constants/fitme-theme.ts`) instead of the web `fm` system: no Barlow Condensed / DM Sans, no light theme, missing tokens (category colours, accent dim/mid, card-alt).
- API layer duplicated (`lib/fitness-api.ts`) instead of reusing typed web `*.api.ts`.
- Missing screens: onboarding, programs, settings/lang, ai-coach.
- `apps/mobile/AGENTS.md` has no project rules, so the agent had no source of truth.

## Rules for every mobile task (add to `apps/mobile/AGENTS.md`)
1. **The web app is the source of truth.** Every mobile screen names its web page and components and must match them in layout, copy, states and colours.
2. Use only tokens from `@fitness-me/shared/tokens`. No new colour, radius or font values.
3. React Native has no `oklch()` — tokens are stored as hex/rgba, converted once from `apps/web/src/app/globals.css`.
4. Data access only through the shared API functions; no ad-hoc `fetch`/axios in screens.
5. One screen per task. No unrelated refactors. Readable, formatted code (no one-line components).
6. Every screen covers loading, empty, error and (where relevant) offline states.

## Slices (each one = one senior task + architect review)

### 0. Ground rules and references
- Update `apps/mobile/AGENTS.md` with the rules above.
- Save web screenshots at 390×844 (dark + light) to `docs/design/mobile-ref/<screen>.png`.
- Done when: rules exist, a screenshot exists for every screen in slice 5.

### 1. Shared design tokens
- Add `packages/shared/src/tokens.ts`: dark + light palettes (all `--fm-*` vars as hex), category colours, radii, spacing, font families.
- Mobile theme provider + `useTheme()` reading system scheme; remove `constants/fitme-theme.ts` and `constants/theme.ts` usage.
- Done when: `pnpm typecheck` passes; no hard-coded colours remain in `apps/mobile/src` (`grep -nE "#[0-9a-fA-F]{3,6}" apps/mobile/src` only hits tokens).

### 2. Fonts and primitives
- Load Barlow Condensed (900/700) and DM Sans (300–600) via `expo-font`; splash waits for fonts.
- Port `components/fm` primitives to RN: `FmBtn`, `FmBadge`, `AppHeader`, input, card, icons. Same names and props as web where possible.
- Done when: a hidden `/dev/kit` screen shows every primitive and matches the web kit by screenshot.

### 3. App shell and base layouts
- Root `_layout.tsx`: providers (theme, fonts, React Query, auth, lang), splash until fonts + session are ready.
- Route groups mirroring web: `(auth)` (centered auth layout like `app/(auth)/layout.tsx`) and `(app)` with an auth guard (no token → `/login`; onboarding not complete → `/onboarding`).
- Bottom tab bar ported from `app/(app)/layout.tsx`: Home, Workouts, Programs, Exercises, Metrics + account button (settings sheet). Same icons, labels (EN/RU), active state; safe-area aware.
- `ScreenLayout` wrapper: safe area, `AppHeader`, scroll/refresh, standard padding from tokens; plus shared `LoadingState`, `EmptyState`, `ErrorState`.
- Global slots from web layout: `ActiveWorkoutWidget` placeholder above tab bar (wired in 5.4), AI coach entry hidden behind feature flag.
- Every tab routes to a placeholder screen built only from `ScreenLayout`.
- Done when: login → tabs → each placeholder → settings sheet → logout works on a phone; tab bar and header match the web screenshots at 390px; typecheck + lint pass.

### 4. Shared API layer
- Move types + request functions from `apps/web/src/features/*/*.api.ts` into `packages/shared` behind an injected HTTP client (web: axios + sessionStorage; mobile: SecureStore + refresh).
- Web keeps working unchanged in behaviour; mobile deletes `lib/fitness-api.ts`.
- Done when: web and mobile typecheck; web smoke test (login, dashboard, log a set) still passes.

### 5. Screens (one per task, in this order)
| # | Mobile route | Web reference |
|---|---|---|
| 5.1 | `(auth)/login`, `(auth)/register` | `app/(auth)/login`, `register`, `features/auth` |
| 5.2 | `onboarding` | `app/onboarding`, `features/onboarding` |
| 5.3 | `(tabs)/index` dashboard | `app/(app)/dashboard`, `features/dashboard` |
| 5.4 | `(tabs)/workouts` | `app/(app)/workouts`, `WorkoutHistoryCard`, `ActiveWorkoutWidget` |
| 5.5 | `workouts/[id]` set logger | `app/(app)/workouts/[id]`, `SetLogger`, `ExerciseGroupBlock`, `NoteModal`, `AlternativeDrawer` |
| 5.6 | `(tabs)/exercises` | `app/(app)/exercises`, `features/exercises` |
| 5.7 | `programs` | `app/(app)/programs`, `features/programs`, `features/plans` |
| 5.8 | `(tabs)/metrics` | `app/(app)/metrics`, `features/metrics` |
| 5.9 | settings + EN/RU | `features/settings`, `lib/lang-context.tsx` |
| 5.10 | AI coach (paid) | `features/ai-coach` — after the rest is stable |

Each screen brief: route, web reference files, screenshot path, API functions used, states to cover.
Done when: side-by-side screenshot matches the reference; all states work against `api.repwise.online` (or local backend); typecheck + lint pass; checked on a real phone in a dev build.

### 6. Release
- EAS profiles (`eas.json`): development, preview, production; app icon/splash from brand assets.
- iOS TestFlight + Google Play internal testing.

## Open decisions
- Keep `react-native-web` / `expo export --platform web` build, or mobile-only?
- Light theme on mobile in v1, or dark only?
- Push notifications / offline logging — in v1 or later?
