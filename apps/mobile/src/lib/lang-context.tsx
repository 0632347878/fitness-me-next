// Ported from apps/web/src/lib/lang-context.tsx at commit 49f9b30.
// The language is kept in memory only. TODO(slice 4): load/save it through
// `/users/me` (`lang`) like web, and dedupe with web.
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { translations, type Lang } from "./i18n";

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => Promise<void>;
  loading: boolean;
};

const LangContext = createContext<LangContextValue>({
  lang: "en",
  setLang: async () => {},
  loading: false,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  const setLang = useCallback(async (next: Lang) => {
    setLangState(next);
  }, []);

  const value = useMemo(
    () => ({ lang, setLang, loading: false }),
    [lang, setLang],
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function useT() {
  const { lang } = useLang();
  return translations[lang];
}
