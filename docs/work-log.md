# Repwise frontend work log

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
