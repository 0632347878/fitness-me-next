import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  defaultTheme,
  palettes,
  type FmPalette,
  type FmThemeName,
} from "@fitness-me/shared/tokens";

import { getPref, setPref } from "../lib/prefs";

type ThemeContextValue = {
  theme: FmThemeName;
  colors: FmPalette;
  toggle: () => void;
  setTheme: (theme: FmThemeName) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

// User-toggled theme, saved on the device. Does not follow the OS colour scheme
// (web default is dark: apps/web/src/lib/theme-context.tsx).
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<FmThemeName>(defaultTheme);

  useEffect(() => {
    void getPref("theme").then((saved) => {
      if (saved === "dark" || saved === "light") setThemeState(saved);
    });
  }, []);

  const setTheme = useCallback((next: FmThemeName) => {
    setThemeState(next);
    void setPref("theme", next);
  }, []);

  const toggle = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, colors: palettes[theme], toggle, setTheme }),
    [theme, toggle, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error("useTheme must be used inside <ThemeProvider>");
  }
  return value;
}
