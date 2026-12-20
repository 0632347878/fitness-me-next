// TODO: once these gates can fail, `app/index.tsx` must route to `/onboarding` or
// `/consent` (outside `(app)`) when a gate fails, or the `(app)` redirect and the
// index redirect will loop.
// Route gates for the signed-in area. Stubs until the data layer exists.

// TODO(slice 4): read `consent.required` from `/users/me`.
export function useConsentGate(): { ready: boolean; ok: boolean } {
  return { ready: true, ok: true };
}

// TODO(5.2): use `isOnboardingComplete(profile)` once the onboarding feature is ported.
export function useOnboardingGate(): { ready: boolean; ok: boolean } {
  return { ready: true, ok: true };
}
