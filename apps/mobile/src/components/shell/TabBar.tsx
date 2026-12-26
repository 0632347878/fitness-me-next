import type { BottomTabBarProps } from "expo-router/js-tabs";
import { usePathname } from "expo-router";
import type { ComponentType } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FmText, Icon, type IconProps } from "../fm";
import { isFeatureEnabled } from "../../lib/feature-flags";
import { useLang, useT } from "../../lib/lang-context";
import { useSettings } from "../../lib/settings-context";
import { letterSpacing, useTheme } from "../../theme";
import { ActiveWorkoutSlot } from "./ActiveWorkoutSlot";

const AI_COACHING_ENABLED = isFeatureEnabled("ai-coaching");

type Tab = {
  name: string;
  href: string;
  label: string;
  IconComp: ComponentType<IconProps>;
};

// Port of the web tab bar: apps/web/src/app/(app)/layout.tsx:38-44,68-123,
// styles layout.module.css:15-66 (bar 64px high + bottom safe-area inset).
export function TabBar({ navigation, state }: BottomTabBarProps) {
  const { colors } = useTheme();
  const { lang } = useLang();
  const t = useT();
  const { open: openSettings } = useSettings();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const tabs: Tab[] = [
    { name: "dashboard", href: "/dashboard", label: t.nav.home, IconComp: Icon.Home },
    { name: "workouts/index", href: "/workouts", label: t.nav.workouts, IconComp: Icon.Dumbbell },
    {
      name: "programs",
      href: "/programs",
      label: lang === "ru" ? "Программы" : "Programs",
      IconComp: Icon.Chart,
    },
    { name: "exercises", href: "/exercises", label: t.nav.exercises, IconComp: Icon.Search },
    { name: "metrics", href: "/metrics", label: t.nav.metrics, IconComp: Icon.Chart },
  ];

  function press(name: string) {
    const route = state.routes.find((r) => r.name === name);
    const event = navigation.emit({
      type: "tabPress",
      target: route?.key,
      canPreventDefault: true,
    });
    if (!event.defaultPrevented) {
      navigation.navigate(name);
    }
  }

  return (
    <View>
      <ActiveWorkoutSlot />
      {/* TODO(5.10): <AiCoachWidget /> */}
      {AI_COACHING_ENABLED && null}
      <View
        style={[
          styles.bar,
          {
            height: 64 + insets.bottom,
            paddingBottom: insets.bottom,
            backgroundColor: colors.bgCard,
            borderTopColor: colors.border,
          },
        ]}
      >
        {tabs.map(({ name, href, label, IconComp }) => {
          const active = pathname.startsWith(href);
          const color = active ? colors.accentRaw : colors.textMuted;
          return (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: active }}
              onPress={() => press(name)}
              style={styles.tab}
            >
              {active ? (
                <View
                  style={[styles.indicator, { backgroundColor: colors.accent }]}
                />
              ) : null}
              <IconComp s={20} c={color} />
              <TabLabel color={color}>{label}</TabLabel>
            </Pressable>
          );
        })}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={lang === "ru" ? "Аккаунт" : "Account"}
          onPress={openSettings}
          style={styles.tab}
        >
          <Icon.User s={20} c={colors.textMuted} />
          <TabLabel color={colors.textMuted}>
            {lang === "ru" ? "Аккаунт" : "Account"}
          </TabLabel>
        </Pressable>
      </View>
    </View>
  );
}

// .tabLabel layout.module.css:61-66
function TabLabel({ color, children }: { color: string; children: string }) {
  const { lang } = useLang();
  return (
    <FmText
      font="display"
      weight={lang === "en" ? 700 : 600}
      numberOfLines={1}
      style={[
        { color, fontSize: lang === "en" ? 10 : 9 },
        // Russian labels are longer and not condensed: in capitals they overlap.
        lang === "en" && { letterSpacing: letterSpacing(0.06, 10), textTransform: "uppercase" },
      ]}
    >
      {children}
    </FmText>
  );
}

const styles = StyleSheet.create({
  // .tabBar layout.module.css:15-29
  bar: {
    flexDirection: "row",
    alignItems: "stretch",
    borderTopWidth: 1,
  },
  // .tab layout.module.css:31-45
  tab: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  // .tabIndicator layout.module.css:50-59
  indicator: {
    position: "absolute",
    top: 0,
    alignSelf: "center",
    width: 32,
    height: 2,
    borderRadius: 2,
  },
});
