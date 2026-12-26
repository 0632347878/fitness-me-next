import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@fitness-me/shared/query-keys";
import { useLocalSearchParams, useRouter } from "expo-router";

import { FmBtn, Icon } from "../../../components/fm";
import { ScreenLayout } from "../../../components/shell/ScreenLayout";
import { EmptyState, ErrorState, LoadingState } from "../../../components/shell/states";
import { SetLogger } from "../../../features/workouts/components/SetLogger";
import { WorkoutHistoryCard } from "../../../features/workouts/components/WorkoutHistoryCard";
import { getWorkout, getWorkouts } from "../../../features/workouts/workouts.api";
import { ApiError } from "../../../lib/api-client";
import { useCopy } from "../../../lib/copy";

// Port of apps/web/src/app/(app)/workouts/[id]/page.tsx. The only place with a set
// logger: tab screens stay mounted, and two loggers would overwrite each other's sets.
export default function WorkoutSessionScreen() {
  const { id, exerciseId } = useLocalSearchParams<{ id: string; exerciseId?: string }>();
  const router = useRouter();
  const { L, loadFailed } = useCopy();
  const session = useQuery({
    queryKey: queryKeys.workouts.detail(id),
    queryFn: () => getWorkout(id),
  });
  const { data: allSessions = [] } = useQuery({
    queryKey: queryKeys.workouts.all,
    queryFn: getWorkouts,
  });
  const missing = session.error instanceof ApiError && session.error.status === 404;
  const toList = () => router.navigate("/workouts");

  return (
    <ScreenLayout
      title={L("Workout", "Тренировка")}
      onRefresh={async () => {
        await session.refetch();
      }}
    >
      {session.isLoading ? (
        <LoadingState />
      ) : session.data?.finishedAt ? (
        <>
          <WorkoutHistoryCard session={session.data} />
          <FmBtn variant="ghost" onPress={toList}>
            {L("All workouts", "Все тренировки")}
          </FmBtn>
        </>
      ) : session.data ? (
        <SetLogger
          key={session.data.id}
          session={session.data}
          allSessions={allSessions}
          initialExerciseId={exerciseId}
          onDone={toList}
        />
      ) : missing ? (
        <EmptyState
          icon={Icon.Dumbbell}
          title={L("Workout not found", "Тренировка не найдена")}
          body={L("It may have been deleted.", "Возможно, она удалена.")}
          action={<FmBtn onPress={toList}>{L("All workouts", "Все тренировки")}</FmBtn>}
        />
      ) : (
        <ErrorState {...loadFailed} onRetry={() => void session.refetch()} />
      )}
    </ScreenLayout>
  );
}
