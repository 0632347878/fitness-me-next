import { ScreenLayout } from "../../components/shell/ScreenLayout";
import { useLang } from "../../lib/lang-context";

// Placeholder until the screen is ported (docs/plan/mobile-rn-plan.md, slice 5).
// Label has no i18n key on web: apps/web/src/app/(app)/layout.tsx:41.
export default function ProgramsScreen() {
  const { lang } = useLang();
  return <ScreenLayout title={lang === "ru" ? "Программы" : "Programs"} />;
}
