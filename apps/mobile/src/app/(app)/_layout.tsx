import { Tabs } from "expo-router/js-tabs";

import { AccountSheet } from "../../components/shell/AccountSheet";
import { TabBar } from "../../components/shell/TabBar";
import { SettingsProvider } from "../../lib/settings-context";
import { useTheme } from "../../theme";

// Port of apps/web/src/app/(app)/layout.tsx. The tab bar is custom (TabBar)
// to match the web bar; route guards live in the root layout.
export default function AppLayout() {
  const { colors } = useTheme();
  return (
    <SettingsProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: colors.bg },
        }}
        backBehavior="history"
        tabBar={(props) => <TabBar {...props} />}
      >
        <Tabs.Screen name="dashboard" />
        <Tabs.Screen name="workouts/index" />
        <Tabs.Screen name="workouts/[id]" />
        <Tabs.Screen name="programs" />
        <Tabs.Screen name="exercises" />
        <Tabs.Screen name="metrics" />
      </Tabs>
      <AccountSheet />
    </SettingsProvider>
  );
}
