// Expo SDK 52+ detects pnpm/Turborepo workspaces automatically (watchFolders,
// nodeModulesPaths), so packages/shared is resolved without extra config.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.resolver.unstable_enablePackageExports = true;

// React versions are aligned across the monorepo (pnpm-workspace.yaml `overrides`
// pin react/react-dom to 19.2.3, the version Expo SDK 57 / RN 0.86 require), so
// there should be a single copy. This pin is belt-and-braces: every `react` /
// `react/*` import (jsx-runtime, compiler-runtime, ...) resolves from apps/mobile
// whoever imports it, so a stale nested copy can never produce "Invalid hook call".
const mobilePackageJson = path.join(__dirname, "package.json");
const defaultResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolve = defaultResolveRequest ?? context.resolveRequest;
  if (moduleName === "react" || moduleName.startsWith("react/")) {
    return resolve({ ...context, originModulePath: mobilePackageJson }, moduleName, platform);
  }
  return resolve(context, moduleName, platform);
};

module.exports = config;
