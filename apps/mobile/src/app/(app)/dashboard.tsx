import { Link } from "expo-router";

import { ScreenLayout } from "../../components/shell/ScreenLayout";
import { useT } from "../../lib/lang-context";
import { useTheme } from "../../theme";

// Placeholder until the dashboard is ported (docs/plan/mobile-rn-plan.md, 5.3).
export default function DashboardScreen() {
  const t = useT();
  const { colors } = useTheme();
  return (
    <ScreenLayout title={t.nav.home}>
      {__DEV__ ? (
        <Link href="/dev/kit" style={{ color: colors.accent }}>
          Open dev kit
        </Link>
      ) : null}
    </ScreenLayout>
  );
}
