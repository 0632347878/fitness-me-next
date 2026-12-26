import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FmCaps, FmCard, FmText, Icon } from "../../../components/fm";
import { useCopy } from "../../../lib/copy";
import { formatDate } from "../../../lib/dates";
import { useTheme } from "../../../theme";
import type { WorkoutSession } from "../workouts.api";
import { SetLine } from "./SetLine";

// Port of apps/web/src/features/workouts/components/HistoryPanel.tsx (full screen).
export function HistoryPanel({
  exerciseId,
  name,
  allSessions,
  onClose,
}: {
  exerciseId: string;
  name: string;
  allSessions: WorkoutSession[];
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const { L, lang } = useCopy();
  const insets = useSafeAreaInsets();
  const history = allSessions
    .filter((s) => s.finishedAt && s.sets.some((set) => set.exercise.id === exerciseId))
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, 10);

  return (
    <Modal
      visible
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={L("Back", "Назад")}
            hitSlop={8}
            onPress={onClose}
            style={[styles.back, { backgroundColor: colors.bgCard }]}
          >
            <Icon.ChevLeft s={16} c={colors.textSub} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <FmCaps size={11} em={0.1} color={colors.textMuted}>
              {L("History", "История")}
            </FmCaps>
            <FmCaps size={18} weight={800} numberOfLines={2}>
              {name}
            </FmCaps>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={{
            gap: 14,
            paddingVertical: 14,
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 20,
          }}
        >
          {history.length === 0 ? (
            <View style={{ alignItems: "center", paddingTop: 60, gap: 6 }}>
              <FmCaps size={18} weight={800} color={colors.textSub}>
                {L("No history", "Нет истории")}
              </FmCaps>
              <FmText style={{ fontSize: 13, color: colors.textSub }}>
                {L("This will be your first set", "Это будет твой первый подход")}
              </FmText>
            </View>
          ) : null}
          {history.map((session) => {
            const sets = session.sets.filter((set) => set.exercise.id === exerciseId);
            const volume = sets.reduce((sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0), 0);
            return (
              <FmCard key={session.id}>
                <View style={[styles.cardHead, { borderBottomColor: colors.border }]}>
                  <FmText weight={600} style={{ fontSize: 13 }}>
                    {formatDate(new Date(session.startedAt), "EEE, d MMM", lang)}
                  </FmText>
                  <FmCaps size={12} em={0.06} color={colors.textMuted}>
                    {volume > 0
                      ? L(`${volume} kg vol`, `${volume} кг объём`)
                      : L(`${sets.length} sets`, `${sets.length} подх.`)}
                  </FmCaps>
                </View>
                <View style={{ paddingHorizontal: 14 }}>
                  {sets.map((set, i) => (
                    <SetLine key={set.id} set={set} index={i} last={i === sets.length - 1} />
                  ))}
                </View>
              </FmCard>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  back: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
  },
});
