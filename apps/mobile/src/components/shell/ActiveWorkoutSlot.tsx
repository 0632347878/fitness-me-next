import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@fitness-me/shared/query-keys";
import { usePathname, useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { getActiveWorkout } from "../../features/workouts/workouts.api";
import { useCopy } from "../../lib/copy";
import { useTheme } from "../../theme";
import { FmCaps, FmText, Icon } from "../fm";

// Port of apps/web/src/features/workouts/components/ActiveWorkoutWidget.tsx. Web floats
// it over the page; here it takes its own space above the tab bar, so it never covers
// the last button of a screen.
export function ActiveWorkoutSlot() {
  const pathname = usePathname();
  const router = useRouter();
  const { colors } = useTheme();
  const { L } = useCopy();
  const { data: active } = useQuery({
    queryKey: queryKeys.workouts.active,
    queryFn: getActiveWorkout,
    refetchInterval: 60_000,
    retry: 1,
  });

  // The workout screens already show the active session.
  if (!active || pathname.startsWith("/workouts")) return null;

  return (
    <View style={{ backgroundColor: colors.bg, paddingHorizontal: 16, paddingBottom: 10 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={L("Resume active workout", "Продолжить активную тренировку")}
        onPress={() => router.push({ pathname: "/workouts/[id]", params: { id: active.id } })}
        style={[
          styles.widget,
          {
            backgroundColor: colors.bgCardAlt,
            borderColor: colors.border,
            borderLeftColor: colors.accentRaw,
          },
        ]}
      >
        <View style={[styles.icon, { backgroundColor: colors.accent }]}>
          <Icon.Bolt s={16} c={colors.bg} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <FmCaps size={10} weight={800} em={0.08} color={colors.accentRaw}>
            {L("Workout in progress", "Тренировка идёт")}
          </FmCaps>
          <FmText weight={600} numberOfLines={1} style={{ fontSize: 13 }}>
            {active.planDayLabel ?? L("Freestyle workout", "Свободная тренировка")}
          </FmText>
        </View>
        <FmText style={{ fontSize: 11, color: colors.textSub }}>
          {L(
            `${active.setsLogged} ${active.setsLogged === 1 ? "set" : "sets"}`,
            `Подходов: ${active.setsLogged}`,
          )}
        </FmText>
        <Icon.ChevRight s={15} c={colors.textSub} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  widget: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRadius: 12,
  },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
});
