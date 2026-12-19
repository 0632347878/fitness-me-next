# Repwise frontend work log

## 2026-12-19 — Presale landing redesign (P1) — branch `feat/presale-checkout`

Scope: web only, no payment changes. Founding Payment Link behaviour untouched; monthly CTA is a placeholder until P3.

Delivered
- New typed copy `features/marketing/content.ts`; rewritten `PresaleLanding.tsx` and `.module.css`; updated `app/presale/page.tsx` metadata/OG. Brand already "Repwise" on this branch.
- Sections: nav, hero, stylised product preview (labelled illustration, slot for real screenshots in `public/presale/`), today vs next (from code: logging, library, programs, metrics shipped; mobile in progress; AI coach coming, flag off), pricing ($49 one-time / $9 per month), refund, FAQ (`<details>`), builder, waitlist, footer, sticky mobile CTA.
- Founding CTA behaviour unchanged (Payment Link env or waitlist). Monthly CTA is a placeholder to the waitlist until P3 (must not reuse the $49 link).
- Checks: tsc via temp tsconfig (apps/web has no resolvable node_modules in this clone) shows no errors in changed files; only pre-existing missing-module errors elsewhere. No web lint script. No new colour literals (only existing `#0d0d12` for text on accent).
- Pending (user): visual checks at 360/390/768/1280, dark and light; real screenshots; P3 payments.

## 2026-12-19 — Presale P1 review fixes (follow-up to b295f36)

RELEASE GATE: P1 must not be deployed without P3 (account -> Stripe Checkout). Until then the hero/pricing account copy and FAQ "tied to that account" are untrue. Landing ships together with Checkout (user decision). `goFounding`/`goMonthly` carry TODO(P3).

Delivered
- Copy: removed false RPE-logging claim (SetLogger shows target RPE; rest shown on TodayWorkoutPage); body metrics copy now bodyweight/body fat/muscle mass (metrics.api.ts).
- Light theme (`html[data-theme="light"]`, set in theme-context/layout): heroBadge, previewTag, highlighted eyebrow, waitlistDone/Error text use `--fm-text-primary`; accent/success/danger kept on borders. Tokens only.
- `rw-flip` keyframes moved into the module CSS; `<FmStyles/>` removed (nothing else on the page used it).
- Weight 800 -> 900 (Barlow loads 700/900); nav CTA is now "See pricing" -> `#pricing`; refund line merged into `PRICING.note` under the price buttons.
- Left as is (awaiting user): audience line, "iOS and Android", "Best value", "science-backed".
- Pending: visual check dark/light at 360/390/768/1280; contrast not measured with a tool.
