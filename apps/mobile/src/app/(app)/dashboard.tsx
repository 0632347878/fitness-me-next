import { useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@fitness-me/shared/query-keys";
import { Link } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { CAT_COLOR, FmBadge, FmBtn, FmCaps, FmCard, FmText, Icon } from "../../components/fm";
import { ScreenLayout } from "../../components/shell/ScreenLayout";
import { ErrorState, LoadingState } from "../../components/shell/states";
import { getDashboardStats, type RecentWorkout } from "../../features/dashboard/dashboard.api";
import { WeeklyChart } from "../../features/dashboard/components/WeeklyChart";
import { TodayWorkout } from "../../features/plans/components/TodayWorkout";
import { getWorkouts } from "../../features/workouts/workouts.api";
import { calcDurationMinutes, weeklySets } from "../../features/workouts/workouts.utils";
import { useAuth } from "../../lib/auth-context";
import { useCopy } from "../../lib/copy";
import { formatDate } from "../../lib/dates";
import { useT } from "../../lib/lang-context";
import { useSettings } from "../../lib/settings-context";
import { fmConstants, useTheme, withAlpha } from "../../theme";

// Port of apps/web/src/app/(app)/dashboard/page.tsx.
export default function DashboardScreen() {
  const t = useT();
  const { colors } = useTheme();
  const { lang, L, loadFailed } = useCopy();
  const { user } = useAuth();
  const { open } = useSettings();
  const queryClient = useQueryClient();
  const { data: stats, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.dashboardStats,
    queryFn: getDashboardStats,
  });

  const { data: workouts } = useQuery({ queryKey: queryKeys.workouts.all, queryFn: getWorkouts });

  const refresh = async () => {
    await Promise.all([
      refetch(),
      queryClient.invalidateQueries({ queryKey: queryKeys.plans.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.workouts.all }),
    ]);
  };

  const header = (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <FmText style={{ fontSize: 12, color: colors.textSub, marginBottom: 2 }}>
            {formatDate(new Date(), "EEEE, d MMMM", lang)}
          </FmText>
          <FmCaps
            accessibilityRole="header"
            size={34}
            weight={900}
            em={-0.01}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {t.dashboard.greeting(user?.name?.split(" ")[0])}
          </FmCaps>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={L("Account", "Аккаунт")}
          onPress={open}
          style={[
            styles.avatar,
            {
              backgroundColor: colors.accent,
              experimental_backgroundImage: `linear-gradient(135deg, ${colors.accent} 0%, ${fmConstants.accentGradientEnd} 100%)`,
              boxShadow: `0 0 0 2px ${colors.bg}, 0 0 0 4px ${colors.accentMid}`,
            },
          ]}
        >
          <FmCaps size={17} weight={800} color={fmConstants.onAccent}>
            {user?.name ? user.name.slice(0, 2) : "FM"}
          </FmCaps>
        </Pressable>
      </View>
      {stats?.streak ? (
        <View
          style={[
            styles.streak,
            { backgroundColor: colors.accentDim, borderColor: colors.accentMid },
          ]}
        >
          <Icon.Flame s={18} c={colors.accentRaw} />
          <FmCaps size={14} em={0.04} color={colors.accent} style={{ flex: 1 }}>
            {t.dashboard.streak(stats.streak)}
          </FmCaps>
          <FmText style={{ fontSize: 12, color: colors.textSub }}>{t.dashboard.keepItUp}</FmText>
        </View>
      ) : null}
    </View>
  );

  return (
    <ScreenLayout header={header} onRefresh={refresh}>
      {isLoading ? (
        <LoadingState />
      ) : isError && !stats ? (
        <ErrorState {...loadFailed} onRetry={() => void refetch()} />
      ) : (
        <>
          <View style={styles.statRow}>
            <StatCard
              value={stats?.workoutsThisWeek ?? 0}
              label={t.dashboard.workoutsThisWeek}
              sub={t.dashboard.workoutsSub}
              color={colors.accent}
            />
            <StatCard
              value={stats?.streak ?? 0}
              label={t.dashboard.streakLabel}
              sub={t.dashboard.streakSub}
              color={colors.accentRaw}
            />
            <StatCard
              value={stats?.currentWeight ?? "—"}
              label={t.dashboard.weightLabel}
              sub={t.dashboard.weightSub}
              color={colors.mobility}
            />
          </View>
          <View style={styles.statRow}>
            <StatCard
              value={stats?.totalWorkouts ?? 0}
              label={t.dashboard.totalWorkouts}
              sub={t.dashboard.allTime}
              color={colors.strength}
            />
            <StatCard
              value={stats?.totalSets ?? 0}
              label={t.dashboard.totalSets}
              sub={t.dashboard.allTime}
              color={colors.flexibility}
            />
          </View>

          <WeeklyChart data={weeklySets(workouts ?? [])} />

          <FmCard style={{ overflow: "hidden" }}>
            <View style={[styles.planHead, { borderBottomColor: colors.borderLight }]}>
              <FmCaps size={13} em={0.08} color={colors.textSub}>
                {L("Today's plan", "План на сегодня")}
              </FmCaps>
            </View>
            <TodayWorkout />
          </FmCard>

          <View>
            <View style={styles.recentHead}>
              <FmCaps size={13} em={0.08} color={colors.textSub}>
                {t.dashboard.recent}
              </FmCaps>
              <Link href="/workouts" asChild>
                <Pressable accessibilityRole="link" hitSlop={12}>
                  <FmText weight={500} style={{ fontSize: 12, color: colors.accent }}>
                    {t.dashboard.seeAll}
                  </FmText>
                </Pressable>
              </Link>
            </View>
            {stats?.recentWorkouts?.length ? (
              <FmCard style={{ paddingHorizontal: 14 }}>
                {stats.recentWorkouts.map((w, i) => (
                  <WorkoutRow key={w.id} w={w} last={i === stats.recentWorkouts.length - 1} />
                ))}
              </FmCard>
            ) : (
              <FmCard style={{ paddingVertical: 24, paddingHorizontal: 14 }}>
                <FmText style={{ fontSize: 13, textAlign: "center", color: colors.textSub }}>
                  {t.dashboard.noWorkouts}
                </FmText>
              </FmCard>
            )}
          </View>

          <Link href="/workouts" asChild>
            <FmBtn size="lg" style={{ borderRadius: 14 }}>
              <Icon.Plus s={18} c={fmConstants.onAccent} />
              {t.dashboard.startWorkout}
            </FmBtn>
          </Link>
        </>
      )}
    </ScreenLayout>
  );
}

function StatCard({
  value,
  label,
  sub,
  color,
}: {
  value: string | number;
  label: string;
  sub: string;
  color: string;
}) {
  const { colors } = useTheme();
  return (
    <FmCard style={styles.stat}>
      <FmCaps size={10} em={0.1} color={colors.textMuted} numberOfLines={1}>
        {sub}
      </FmCaps>
      <FmCaps size={28} weight={900} em={-0.01} color={color}>
        {value}
      </FmCaps>
      <FmText style={{ fontSize: 11, lineHeight: 14, color: colors.textSub }}>{label}</FmText>
    </FmCard>
  );
}

function WorkoutRow({ w, last }: { w: RecentWorkout; last: boolean }) {
  const { colors } = useTheme();
  const { lang } = useCopy();
  const t = useT();
  const exercises = [...new Map(w.sets.map((s) => [s.exercise.id, s.exercise])).values()];
  const duration = calcDurationMinutes(w.startedAt, w.finishedAt);
  const catColor = CAT_COLOR[exercises[0]?.category] ?? colors.accent;
  return (
    <View
      style={[
        styles.workoutRow,
        { borderBottomColor: colors.borderLight, borderBottomWidth: last ? 0 : 1 },
      ]}
    >
      <View
        style={[
          styles.workoutIcon,
          { backgroundColor: withAlpha(catColor, 0.09), borderColor: withAlpha(catColor, 0.19) },
        ]}
      >
        <Icon.Dumbbell s={16} c={catColor} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.workoutDate}>
          <FmText weight={600} style={{ fontSize: 13 }}>
            {formatDate(new Date(w.startedAt), "EEE, d MMM", lang)}
          </FmText>
          {duration != null ? (
            <FmText style={{ fontSize: 11, color: colors.textMuted }}>
              {`${duration} ${lang === "ru" ? "мин" : "min"}`}
            </FmText>
          ) : null}
        </View>
        <View style={styles.badges}>
          {exercises.slice(0, 3).map((ex) => (
            <FmBadge
              key={ex.id}
              cat={ex.category}
              label={ex.name.length > 14 ? `${ex.name.slice(0, 13)}…` : ex.name}
            />
          ))}
          {exercises.length > 3 ? (
            <FmText style={{ fontSize: 10, color: colors.textMuted }}>
              {`+${exercises.length - 3}`}
            </FmText>
          ) : null}
        </View>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <FmCaps size={18} weight={800}>
          {w.sets.length}
        </FmCaps>
        <FmText style={{ fontSize: 10, color: colors.textMuted }}>{t.dashboard.sets}</FmText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 20, paddingHorizontal: 20, paddingBottom: 4 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  streak: {
    marginTop: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statRow: { flexDirection: "row", gap: 8 },
  stat: { flex: 1, minWidth: 0, paddingVertical: 14, paddingHorizontal: 14, gap: 4 },
  planHead: { paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1 },
  recentHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  workoutRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  workoutIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  workoutDate: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  badges: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4 },
});
