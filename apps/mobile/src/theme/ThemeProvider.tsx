import {
  createContext,
  useCallback,
  useContext,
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

type ThemeContextValue = {
  theme: FmThemeName;
  colors: FmPalette;
  toggle: () => void;
  setTheme: (theme: FmThemeName) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

// User-toggled theme, in memory only. Does not follow the OS colour scheme
// (web default is dark: apps/web/src/lib/theme-context.tsx).
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<FmThemeName>(defaultTheme);

  const toggle = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, colors: palettes[theme], toggle, setTheme }),
    [theme, toggle],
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
