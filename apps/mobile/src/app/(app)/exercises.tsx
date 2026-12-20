import { ScreenLayout } from "../../components/shell/ScreenLayout";
import { useT } from "../../lib/lang-context";

// Placeholder until the screen is ported (docs/plan/mobile-rn-plan.md, slice 5).
export default function ExercisesScreen() {
  const t = useT();
  return <ScreenLayout gap={14} title={t.nav.exercises} />;
}
