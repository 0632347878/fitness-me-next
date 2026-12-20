// TypeScript 6 no longer auto-includes @types/*; the tests need these globals.
/// <reference types="jest" />
/// <reference types="node" />

// Matchers registered at runtime by `expo-router/testing-library`, which ships
// no typings for them.
declare global {
  namespace jest {
    interface Matchers<R> {
      toHavePathname(pathname: string): R;
    }
  }
}

export {};
