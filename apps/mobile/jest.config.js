// Flow tests run against the real expo-router tree (src/app) on both native
// platforms. Native modules are mocked in src/test/setup.ts.
const base = {
  setupFilesAfterEnv: ["<rootDir>/src/test/setup.ts"],
  testMatch: ["<rootDir>/src/**/__tests__/**/*.test.{ts,tsx}"],
  moduleNameMapper: {
    "^@/assets/(.*)$": "<rootDir>/assets/$1",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};

module.exports = {
  projects: [
    { displayName: "ios", preset: "jest-expo/ios", ...base },
    { displayName: "android", preset: "jest-expo/android", ...base },
  ],
};
