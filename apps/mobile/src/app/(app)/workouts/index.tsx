import { useMutation, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@fitness-me/shared/query-keys";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import {
  FmBtn,
  FmCaps,
  FmExercisePicker,
  FmNotice,
  FmSheet,
  FmText,
  Icon,
} from "../../../components/fm";
import { ScreenLayout } from "../../../components/shell/ScreenLayout";
import { EmptyState, ErrorState, LoadingState } from "../../../components/shell/states";
import { apiErrorMessage } from "../../../features/auth/authError";
import { getAllExercises } from "../../../features/exercises/exercises.api";
import { useStartTodayWorkout, useTodayWorkout } from "../../../features/plans/hooks/usePlans";
import { WorkoutHistoryCard } from "../../../features/workouts/components/WorkoutHistoryCard";
import { useSessionSync } from "../../../features/workouts/useSessionSync";
import {
  getWorkouts,
  startWorkout,
  type WorkoutHistory,
} from "../../../features/workouts/workouts.api";
import { groupByWorkoutWindow } from "../../../features/workouts/workouts.utils";
import { exerciseName, useCopy } from "../../../lib/copy";
import { formatDate } from "../../../lib/dates";
import { useT } from "../../../lib/lang-context";
import { fmConstants, useTheme } from "../../../theme";

// Port of apps/web/src/app/(app)/workouts/page.tsx.
export default function WorkoutsScreen() {
  const router = useRouter();
  const t = useT();
  const { colors } = useTheme();
  const { L, lang, loadFailed, actionFailed } = useCopy();
  const sync = useSessionSync();
  const [picking, setPicking] = useState(false);
  const [exerciseId, setExerciseId] = useState("");

  const {
    data: workouts,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: queryKeys.workouts.all,
    queryFn: getWorkouts,
  });
  const { data: today } = useTodayWorkout();
  const startToday = useStartTodayWorkout();
  const { data: catalogue = [] } = useQuery({
    queryKey: queryKeys.exercises.allByLang(lang),
    queryFn: () => getAllExercises(lang),
    staleTime: Infinity,
    enabled: picking,
  });

  const start = useMutation({
    mutationFn: () => startWorkout(),
    onSuccess: async (session) => {
      closePicker();
      router.push({ pathname: "/workouts/[id]", params: { id: session.id, exerciseId } });
      await sync(session.id);
    },
  });

  const ongoing = workouts?.find((w) => !w.finishedAt);
  const history = (workouts ?? []).filter(
    (w): w is WorkoutHistory => Boolean(w.finishedAt) && w.sets.length > 0,
  );
  const guided = !ongoing && today && !today.alreadyStarted ? today : null;

  function closePicker() {
    setPicking(false);
    setExerciseId("");
  }

  return (
    <ScreenLayout
      title={t.workouts.title}
      gap={14}
      onRefresh={async () => {
        await refetch();
      }}
    >
      {isLoading ? (
        <LoadingState />
      ) : !workouts ? (
        <ErrorState {...loadFailed} onRetry={() => void refetch()} />
      ) : (
        <>
          {ongoing ? (
            <PlanCard
              overline={L("Workout in progress", "Тренировка идёт")}
              title={
                ongoing.kind === "guided"
                  ? L("Plan workout", "Тренировка по плану")
                  : L("Freestyle workout", "Свободная тренировка")
              }
              body={L(
                `Sets logged: ${ongoing.sets.length}`,
                `Записано подходов: ${ongoing.sets.length}`,
              )}
              label={L("Continue workout", "Продолжить тренировку")}
              onPress={() =>
                router.push({ pathname: "/workouts/[id]", params: { id: ongoing.id } })
              }
            />
          ) : null}
          {guided ? (
            <PlanCard
              overline={L(
                `Week ${guided.currentWeek} · on plan`,
                `Неделя ${guided.currentWeek} · по плану`,
              )}
              title={guided.dayLabel}
              body={L(
                `${guided.exercises.length} exercises`,
                `Упражнений: ${guided.exercises.length}`,
              )}
              label={L(`Start ${guided.dayLabel}`, `Начать: ${guided.dayLabel}`)}
              busy={startToday.isPending}
              onPress={() =>
                startToday.mutate(undefined, {
                  onSuccess: (session) =>
                    router.push({ pathname: "/workouts/[id]", params: { id: session.id } }),
                })
              }
            />
          ) : null}
          {startToday.error ? (
            <FmNotice>{apiErrorMessage(startToday.error, actionFailed)}</FmNotice>
          ) : null}

          {!ongoing && (guided || history.length > 0) ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setPicking(true)}
              style={[
                styles.freestyle,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ]}
            >
              <Icon.Plus s={15} c={colors.textSub} />
              <FmText weight={600} style={{ fontSize: 14, color: colors.textSub }}>
                {guided
                  ? L("Off-plan workout", "Тренировка вне плана")
                  : L("Freestyle workout", "Свободная тренировка")}
              </FmText>
            </Pressable>
          ) : null}

          {!ongoing && history.length === 0 ? (
            <EmptyState
              icon={Icon.Dumbbell}
              title={t.workouts.noWorkouts}
              body={t.workouts.noWorkoutsBody}
              action={
                guided ? undefined : (
                  <FmBtn size="lg" onPress={() => setPicking(true)}>
                    <Icon.Plus s={18} c={fmConstants.onAccent} />
                    {t.workouts.startFirstWorkout}
                  </FmBtn>
                )
              }
            />
          ) : null}

          {history.length > 0 ? (
            <View style={styles.historyHead}>
              <FmCaps size={12} em={0.1} color={colors.textSub}>
                {t.workouts.history}
              </FmCaps>
              <FmText style={{ fontSize: 11, color: colors.textSub }}>
                {L(
                  `${history.length} ${history.length === 1 ? "session" : "sessions"}`,
                  `Всего: ${history.length}`,
                )}
              </FmText>
            </View>
          ) : null}
          {groupByWorkoutWindow(history).map(({ key, sessions }) => (
            <View key={key} style={{ gap: 6 }}>
              <FmCaps size={13} em={0.08} color={colors.textSub}>
                {formatDate(new Date(sessions[0].startedAt), "EEE, d MMM", lang)}
              </FmCaps>
              {sessions.map((session) => (
                <WorkoutHistoryCard key={session.id} session={session} />
              ))}
            </View>
          ))}
        </>
      )}

      <FmSheet
        visible={picking && !ongoing}
        onClose={closePicker}
        closeLabel={L("Close", "Закрыть")}
      >
        <View style={{ gap: 18 }}>
          <View style={{ gap: 4 }}>
            <FmCaps size={22} weight={900}>
              {t.workouts.newWorkout}
            </FmCaps>
            <FmText style={{ fontSize: 13, color: colors.textSub }}>
              {t.workouts.newWorkoutBody}
            </FmText>
          </View>
          <FmExercisePicker
            value={exerciseId}
            onChange={setExerciseId}
            exercises={catalogue.map((ex) => ({
              ...ex,
              name: exerciseName(ex, lang),
              altName: lang === "ru" ? ex.name : ex.nameRu,
            }))}
          />
          {start.error ? <FmNotice>{apiErrorMessage(start.error, actionFailed)}</FmNotice> : null}
          <View style={{ flexDirection: "row", gap: 10 }}>
            <FmBtn variant="ghost" style={{ flex: 1 }} onPress={closePicker}>
              {t.workouts.cancel}
            </FmBtn>
            <FmBtn
              style={{ flex: 1 }}
              disabled={!exerciseId}
              loading={start.isPending}
              onPress={() => start.mutate()}
            >
              {t.workouts.start}
            </FmBtn>
          </View>
        </View>
      </FmSheet>
    </ScreenLayout>
  );
}

function PlanCard({
  overline,
  title,
  body,
  label,
  busy = false,
  onPress,
}: {
  overline: string;
  title: string;
  body: string;
  label: string;
  busy?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={busy}
      onPress={onPress}
      style={[
        styles.guided,
        {
          borderColor: colors.accent,
          backgroundColor: colors.accentDim,
          opacity: busy ? 0.6 : 1,
        },
      ]}
    >
      <View style={{ flex: 1, gap: 3 }}>
        <FmCaps size={12} em={0.06} color={colors.accent}>
          {overline}
        </FmCaps>
        <FmText font="display" weight={800} style={{ fontSize: 20 }}>
          {title}
        </FmText>
        <FmText style={{ fontSize: 12, color: colors.textSub }}>{body}</FmText>
      </View>
      <View style={[styles.go, { backgroundColor: colors.accent }]}>
        <Icon.Bolt s={16} c={fmConstants.onAccent} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  guided: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  go: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  freestyle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  historyHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
