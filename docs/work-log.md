# Repwise frontend work log

## 2026-12-19 — Presale landing redesign (P1) — branch `feat/presale-checkout`

Scope: web only, no payment changes. Founding Payment Link behaviour untouched; monthly CTA is a placeholder until P3.

Delivered
- New typed copy `features/marketing/content.ts`; rewritten `PresaleLanding.tsx` and `.module.css`; updated `app/presale/page.tsx` metadata/OG. Brand already "Repwise" on this branch.
- Sections: nav, hero, stylised product preview (labelled illustration, slot for real screenshots in `public/presale/`), today vs next (from code: logging, library, programs, metrics shipped; mobile in progress; AI coach coming, flag off), pricing ($49 one-time / $9 per month), refund, FAQ (`<details>`), builder, waitlist, footer, sticky mobile CTA.
- Founding CTA behaviour unchanged (Payment Link env or waitlist). Monthly CTA is a placeholder to the waitlist until P3 (must not reuse the $49 link).
- Checks: tsc via temp tsconfig (apps/web has no resolvable node_modules in this clone) shows no errors in changed files; only pre-existing missing-module errors elsewhere. No web lint script. No new colour literals (only existing `#0d0d12` for text on accent).
- Pending (user): visual checks at 360/390/768/1280, dark and light; real screenshots; P3 payments.
