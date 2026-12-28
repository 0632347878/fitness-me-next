import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { FmBtn, FmCaps, FmNotice, FmText } from "../../../components/fm";
import { ErrorState, LoadingState } from "../../../components/shell/states";
import { exerciseName, useCopy } from "../../../lib/copy";
import { useTheme } from "../../../theme";
import { apiErrorMessage } from "../../auth/authError";
import type { Exercise } from "../../exercises/exercises.api";
import { ExerciseMedia } from "../../exercises/components/ExerciseMedia";
import { useMyProgram } from "../../programs/hooks/usePrograms";
import { AlternativeDrawer } from "../../workouts/components/AlternativeDrawer";
import { useGeneratePlan, useStartTodayWorkout, useTodayWorkout } from "../hooks/usePlans";
import type { PrescribedExercise } from "../plans.api";

// Port of apps/web/src/features/plans/components/TodayWorkoutPage.tsx (compact).
export function TodayWorkout() {
  const router = useRouter();
  const { colors } = useTheme();
  const { L, lang, loadFailed, actionFailed } = useCopy();
  const today = useTodayWorkout();
  const { data: myProgram } = useMyProgram();
  const generate = useGeneratePlan();
  const start = useStartTodayWorkout();
  const failure = generate.error ?? start.error;

  if (today.isLoading) {
    return (
      <View style={{ height: 140 }}>
        <LoadingState />
      </View>
    );
  }
  if (today.isError && !today.data) {
    return (
      <View style={{ paddingBottom: 20 }}>
        <ErrorState {...loadFailed} onRetry={() => void today.refetch()} />
      </View>
    );
  }

  const plan = today.data;
  if (!plan) {
    return (
      <View style={styles.empty}>
        <FmText style={{ fontSize: 40, lineHeight: 50 }}>📋</FmText>
        <FmCaps size={26} weight={800} style={{ textAlign: "center" }}>
          {L("No workout plan yet", "Плана пока нет")}
        </FmCaps>
        <FmText style={[styles.emptyBody, { color: colors.textSub }]}>
          {myProgram
            ? L(
                `You have ${myProgram.name} selected. Generate your personalized plan to get started.`,
                `Выбрана программа «${myProgram.name}». Создай персональный план, чтобы начать.`,
              )
            : L(
                "First choose a training program, then generate your plan.",
                "Сначала выбери программу, затем создай план.",
              )}
        </FmText>
        {myProgram ? (
          <FmBtn size="lg" loading={generate.isPending} onPress={() => generate.mutate()}>
            {L("Generate my plan", "Создать план")}
          </FmBtn>
        ) : (
          <FmBtn size="lg" onPress={() => router.push("/programs")}>
            {L("Choose program", "Выбрать программу")}
          </FmBtn>
        )}
        {failure ? <FmNotice>{apiErrorMessage(failure, actionFailed)}</FmNotice> : null}
      </View>
    );
  }

  function openSession(id: string) {
    router.push({ pathname: "/workouts/[id]", params: { id } });
  }

  return (
    <View style={styles.page}>
      <View style={{ marginBottom: 20 }}>
        <FmText weight={700} style={[styles.eyebrow, { color: colors.textSub }]}>
          {(lang === "ru" && plan.plan.templateNameRu) || plan.plan.templateName}
        </FmText>
        <FmCaps size={28} weight={900}>
          {plan.dayLabel}
        </FmCaps>
        <FmText style={{ marginTop: 6, fontSize: 13, color: colors.textSub }}>
          {L(
            `Week ${plan.currentWeek} · Day ${plan.currentDay} · ${plan.exercises.length} exercises`,
            `Неделя ${plan.currentWeek} · День ${plan.currentDay} · упражнений: ${plan.exercises.length}`,
          )}
        </FmText>
      </View>

      <View style={{ gap: 10, marginBottom: 24 }}>
        {plan.exercises.map((ex, i) => (
          <ExerciseRow key={ex.planExerciseId} ex={ex} index={i} />
        ))}
      </View>

      {failure ? (
        <View style={{ marginBottom: 12 }}>
          <FmNotice>{apiErrorMessage(failure, actionFailed)}</FmNotice>
        </View>
      ) : null}
      {plan.alreadyStarted && plan.sessionId ? (
        <FmBtn size="lg" onPress={() => openSession(plan.sessionId!)}>
          {L("Continue workout →", "Продолжить тренировку →")}
        </FmBtn>
      ) : (
        <FmBtn
          size="lg"
          loading={start.isPending}
          onPress={() => start.mutate(undefined, { onSuccess: (session) => openSession(session.id) })}
        >
          {L("Start workout", "Начать тренировку")}
        </FmBtn>
      )}
    </View>
  );
}

// The swap only changes what is shown here, as on web: the session is logged
// against the prescribed exercise.
function ExerciseRow({ ex, index }: { ex: PrescribedExercise; index: number }) {
  const router = useRouter();
  const { colors } = useTheme();
  const { L, lang } = useCopy();
  const [swapping, setSwapping] = useState(false);
  const [substitute, setSubstitute] = useState<Exercise | null>(null);

  const { sets, repsMin, repsMax, rpe, restSec, targetWeight } = ex.prescribed;
  const shown = substitute ?? { ...ex, id: ex.exerciseId };
  const name = exerciseName(shown, lang);
  const reps = repsMin === repsMax ? repsMin : `${repsMin}–${repsMax}`;
  const details = [rpe ? `RPE ${rpe}` : "", restSec ? L(`${restSec}s`, `${restSec} с`) : ""];

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.bgCard,
          borderColor: substitute ? colors.accentMid : colors.border,
        },
      ]}
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={name}
        onPress={() => router.push({ pathname: "/exercises", params: { exerciseId: shown.id } })}
        style={styles.rowMain}
      >
        <View>
          <ExerciseMedia gifUrl={shown.gifUrl} name={shown.name} label={name} style={styles.media} />
          <View style={[styles.index, { backgroundColor: colors.accent }]}>
            <FmText weight={700} style={{ fontSize: 10, color: colors.bgCard }}>
              {index + 1}
            </FmText>
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <FmText weight={700} numberOfLines={2} style={{ fontSize: 15 }}>
            {name}
          </FmText>
          <FmText style={{ marginTop: 3, fontSize: 12, color: colors.textSub }}>
            {shown.muscleGroups.slice(0, 2).join(" · ")}
          </FmText>
          {substitute ? (
            <FmCaps size={10} em={0.08} color={colors.accent} style={{ marginTop: 3 }}>
              {L("swap", "замена")}
            </FmCaps>
          ) : null}
        </View>
      </Pressable>
      <View style={styles.right}>
        <FmText weight={700} style={{ fontSize: 14 }}>
          {`${sets} × ${reps}`}
        </FmText>
        {targetWeight ? (
          <FmText weight={700} style={{ fontSize: 13 }}>
            {`${targetWeight} ${L("kg", "кг")}`}
          </FmText>
        ) : null}
        <FmText style={{ fontSize: 11, color: colors.textSub }}>
          {details.filter(Boolean).join(" · ")}
        </FmText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={L(`Swap ${name}`, `Заменить: ${name}`)}
          hitSlop={10}
          onPress={() => setSwapping(true)}
          style={[styles.swap, { borderColor: colors.border }]}
        >
          <FmCaps size={11} em={0.06} color={colors.textSub}>
            {L("⇄ Swap", "⇄ Замена")}
          </FmCaps>
        </Pressable>
      </View>
      {swapping ? (
        <AlternativeDrawer
          exerciseId={ex.exerciseId}
          onClose={() => setSwapping(false)}
          onSelect={setSubstitute}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { padding: 20, alignItems: "center", gap: 12 },
  emptyBody: { fontSize: 14, lineHeight: 22, textAlign: "center" },
  page: { paddingVertical: 14, paddingHorizontal: 16 },
  eyebrow: { marginBottom: 4, fontSize: 12, letterSpacing: 0.8, textTransform: "uppercase" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderRadius: 14,
  },
  rowMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  media: { width: 48, height: 48, borderRadius: 8 },
  index: {
    position: "absolute",
    top: 0,
    left: 0,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderTopLeftRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  right: { alignItems: "flex-end", gap: 4 },
  swap: { marginTop: 2, borderWidth: 1, borderRadius: 6, paddingVertical: 4, paddingHorizontal: 8 },
});
