// Ported from apps/web/src/lib/settings-context.tsx at commit 49f9b30.
// TODO(slice 4): dedupe with web.
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type SettingsContextValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const SettingsContext = createContext<SettingsContextValue>({
  isOpen: false,
  open: () => {},
  close: () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const value = useMemo(() => ({ isOpen, open, close }), [isOpen, open, close]);
  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
