// Expo SDK 52+ detects pnpm/Turborepo workspaces automatically (watchFolders,
// nodeModulesPaths), so packages/shared is resolved without extra config.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.resolver.unstable_enablePackageExports = true;

// Hoisted pnpm monorepo with different React pins: apps/web uses 19.2.4 and
// apps/mobile 19.2.3, so the root node_modules/react is 19.2.4 while
// apps/mobile/node_modules/react is 19.2.3. react-native (hoisted at the root)
// would load the root copy and app code the mobile copy -> two React copies ->
// "Invalid hook call". Force every `react` / `react/*` import (jsx-runtime,
// compiler-runtime, ...) to resolve from apps/mobile, whoever imports it.
// apps/mobile has no own react-dom (not used by native), so only react is pinned.
// See the Expo monorepo guide. Long-term fix: align React versions across apps.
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
