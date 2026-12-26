# Repwise Mobile — Agent Guide

# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

## Plan

Work follows `docs/plan/mobile-rn-plan.md` (repo root). Do one slice or one screen per task and log it in `docs/work-log.md`.

## Rules for every mobile task

1. **The web app is the source of truth.** Every mobile screen names its web page and components (`apps/web/src/app/**`, `apps/web/src/features/**`, `apps/web/src/components/fm`) and must match them in structure, copy, states and styles. Port, do not reinvent.
2. Colours and font families/weights come only from `@fitness-me/shared/tokens`. Sizes, spacing, radii and letter-spacing are copied 1:1 from the cited web CSS/TSX — no invented scales.
3. React Native has no `oklch()` — tokens are stored as hex/rgba, converted once from the web CSS/TSX (`globals.css`, `components/fm`).
4. Data access only through the shared API functions; no ad-hoc `fetch`/axios in screens. Read config from `src/lib/env.ts`, never from `process.env` directly.
5. One slice or screen per task. No unrelated refactors. Readable, formatted code — no one-line components or minified JSX.
6. Every screen covers loading, empty, error and (where relevant) offline states.

## Commands (from repo root)

```bash
pnpm --filter @fitness-me/mobile start       # Expo dev server
pnpm --filter @fitness-me/mobile typecheck   # tsc --noEmit
pnpm --filter @fitness-me/mobile lint        # expo lint (ESLint flat config)
pnpm --filter @fitness-me/mobile test        # jest
```

Builds: EAS profiles in `eas.json` — `development` (dev client), `preview` (internal), `production` (stores), `android-apk` (internal APK).
