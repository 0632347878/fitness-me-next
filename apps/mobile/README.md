# Repwise Mobile

React Native client built with Expo SDK 57 and Expo Router.

## Requirements

- Node.js 20.19.4 or newer
- pnpm 10.30.3 (managed by Corepack)
- iOS Simulator, Android Emulator, or an Expo development build

## Run

From the repository root:

```bash
corepack enable
pnpm install
cp apps/mobile/.env.example apps/mobile/.env.local
pnpm --filter @fitness-me/mobile ios
# or: pnpm --filter @fitness-me/mobile android
```

The app connects to `https://api.repwise.online` by default. Set `EXPO_PUBLIC_API_URL` only when using a different backend. For local development, `localhost` works for the iOS Simulator; Android Emulator commonly uses `http://10.0.2.2:3001`. A physical device needs the computer's LAN address.

JWT access and refresh tokens are stored with Expo SecureStore. The client refreshes an expired access token once and signs out if refresh fails.

## Running

Pick the client first:

- Expo Go (`pnpm --filter @fitness-me/mobile start:go`): quickest, but only contains the native modules bundled with Expo Go. Anything else (for example `react-native-svg` at a different version) may be missing.
- Development build (`pnpm --filter @fitness-me/mobile start:dev`): a build of this app with `expo-dev-client`. Rebuild it (`eas build --profile development`, or `expo run:ios` / `expo run:android`) every time a native dependency is added or upgraded, e.g. `react-native-svg`; JS-only changes do not need a rebuild.

Backend selection: the API URL comes from `apps/mobile/.env.local` (`EXPO_PUBLIC_API_URL`). Without it the app uses production (`https://api.repwise.online`).

| Target | `EXPO_PUBLIC_API_URL` |
| --- | --- |
| Production (default) | unset |
| iOS Simulator | `http://localhost:3001` |
| Android Emulator | `http://10.0.2.2:3001` |
| Physical phone | `http://<computer LAN IP>:3001` |

Expo inlines `EXPO_PUBLIC_*` at bundle time, so always restart with a cleared cache after changing env: `pnpm --filter @fitness-me/mobile start -c`. In development the resolved API URL is logged once at startup (`[env] API URL: ...`).

Web (`pnpm --filter @fitness-me/mobile web`) is a dev convenience only, not a target; it stores tokens in `localStorage`.
