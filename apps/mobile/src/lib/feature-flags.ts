// Copied from apps/web/src/lib/feature-flags.ts at commit 49f9b30.
// TODO(slice 4): dedupe with web (move to a shared package after the presale merge).
// The flags JSON next to it (config/feature-flags.json) is copied from apps/web/src/config/feature-flags.json at 49f9b30 (JSON has no comments).
import featureFlagsConfig from "../config/feature-flags.json";

export type FeatureFlag = keyof typeof featureFlagsConfig.flags;

/**
 * Central access point for feature flags.
 * Keep consumers behind this helper so the JSON source can later be replaced
 * by an admin API without changing feature code.
 */
export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return featureFlagsConfig.flags[flag].enabled;
}
