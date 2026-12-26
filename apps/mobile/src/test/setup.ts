// Jest setup for the mobile flow tests. Mocks every native module the app
// touches at runtime so the real `src/app` tree can render in Node.
import "react-native-gesture-handler/jestSetup";

jest.setTimeout(30000);

// In-memory SecureStore. Exposed so tests can seed and inspect tokens.
const mockSecureStore = new Map<string, string>();
(globalThis as { __secureStore?: Map<string, string> }).__secureStore =
  mockSecureStore;

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(async (key: string) => mockSecureStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockSecureStore.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockSecureStore.delete(key);
  }),
}));

// Fonts are "loaded" immediately; no assets are fetched in tests.
jest.mock("expo-font", () => ({
  ...jest.requireActual("expo-font"),
  useFonts: () => [true, null],
  loadAsync: jest.fn(async () => undefined),
  isLoaded: jest.fn(() => true),
}));

jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: jest.fn(async () => true),
  hideAsync: jest.fn(async () => true),
  hide: jest.fn(),
  setOptions: jest.fn(),
}));

jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: jest.fn(async () => undefined),
  getBackgroundColorAsync: jest.fn(async () => null),
}));

jest.mock("expo-status-bar", () => ({
  StatusBar: () => null,
  setStatusBarStyle: jest.fn(),
}));

jest.mock("react-native-safe-area-context", () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require("react-native-safe-area-context/jest/mock").default,
);

// Reduce noise: the dev API URL log in env.ts.
jest.spyOn(console, "log").mockImplementation(() => undefined);

// Reanimated's own jest mock needs the worklets runtime mocked first;
// expo-router's testing-library otherwise falls back to an empty reanimated
// module (`useSharedValue is not a function`).
jest.mock("react-native-worklets", () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require("react-native-worklets/lib/module/mock"),
);

// Reanimated's mock has no `useReducedMotion`, which ExerciseMedia uses. It is added to
// the mock itself because expo-router's testing-library mocks the package again later.
jest.mock("react-native-reanimated/mock", () => ({
  ...jest.requireActual("react-native-reanimated/mock"),
  useReducedMotion: () => false,
}));
