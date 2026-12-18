// Expo SDK 52+ detects pnpm/Turborepo workspaces automatically (watchFolders,
// nodeModulesPaths), so packages/shared is resolved without extra config.
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.resolver.unstable_enablePackageExports = true;

module.exports = config;
