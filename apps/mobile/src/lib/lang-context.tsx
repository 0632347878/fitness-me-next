// Ported from apps/web/src/lib/lang-context.tsx. The language lives in the account
// (`/users/me`); the last choice is also kept on the device for the login screen.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { api } from "./api";
import { useAuth } from "./auth-context";
import { translations, type Lang } from "./i18n";
import { getPref, setPref } from "./prefs";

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
  const { signedIn } = useAuth();
  const [lang, setLangState] = useState<Lang>("en");
  const [loading, setLoading] = useState(false);

  const apply = useCallback((next: Lang) => {
    setLangState(next);
    void setPref("lang", next);
  }, []);

  useEffect(() => {
    let active = true;
    void getPref("lang").then((saved) => {
      if (active && (saved === "ru" || saved === "en")) setLangState(saved);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    async function syncWithAccount() {
      // A choice made offline wins over the account and is sent now.
      if ((await getPref("langPending")) === "1") {
        const lang = await getPref("lang");
        if (lang === "ru" || lang === "en") await api.users.updateMe({ lang });
        await setPref("langPending", "0");
        return;
      }
      const me = await api.users.getMe();
      if (active && (me?.lang === "ru" || me?.lang === "en")) apply(me.lang);
    }
    syncWithAccount().catch(() => {});
    return () => {
      active = false;
    };
  }, [signedIn, apply]);

  const setLang = useCallback(
    async (next: Lang) => {
      apply(next);
      setLoading(true);
      try {
        await setPref("langPending", "1");
        await api.users.updateMe({ lang: next });
        await setPref("langPending", "0");
      } catch {
        // Offline: the device keeps the choice and sends it on the next start.
      } finally {
        setLoading(false);
      }
    },
    [apply],
  );

  const value = useMemo(() => ({ lang, setLang, loading }), [lang, setLang, loading]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function useT() {
  const { lang } = useLang();
  return translations[lang];
}
