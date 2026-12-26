import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { CAT_COLOR, FmBadge, FmCaps, FmCard, FmText, Icon } from "../../../components/fm";
import { useCopy } from "../../../lib/copy";
import { formatDate } from "../../../lib/dates";
import { useTheme, withAlpha } from "../../../theme";
import type { WorkoutSession } from "../workouts.api";
import { calcDurationMinutes, groupSetsByExercise } from "../workouts.utils";
import { SetLine } from "./SetLine";

// Port of WorkoutHistoryCard.tsx and ExerciseGroupBlock.tsx. The day is shown by the
// parent list, so the card shows the start time.
export function WorkoutHistoryCard({ session }: { session: WorkoutSession }) {
  const { colors } = useTheme();
  const { L, lang } = useCopy();
  const [expanded, setExpanded] = useState(false);
  const duration = calcDurationMinutes(session.startedAt, session.finishedAt);
  const groups = groupSetsByExercise(session.sets);
  const color = CAT_COLOR[groups[0]?.category] ?? colors.accent;
  const time = formatDate(new Date(session.startedAt), "HH:mm", lang);

  return (
    <FmCard>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={L(
          `Workout at ${time}, ${session.sets.length} sets`,
          `Тренировка в ${time}, подходов: ${session.sets.length}`,
        )}
        onPress={() => setExpanded((v) => !v)}
        style={styles.head}
      >
        <View style={[styles.icon, { backgroundColor: withAlpha(color, 0.15) }]}>
          <Icon.Dumbbell s={17} c={color} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <FmText style={{ fontSize: 11, color: colors.textSub }}>
            {duration != null ? `${time} · ${duration} ${L("min", "мин")}` : time}
          </FmText>
          <View style={styles.badges}>
            {groups.slice(0, 2).map((g) => (
              <FmBadge key={g.exerciseId} cat={g.category} label={g.exerciseName.slice(0, 14)} />
            ))}
            {groups.length > 2 ? (
              <FmText style={{ fontSize: 10, color: colors.textSub }}>
                {L(`+${groups.length - 2} more`, `ещё ${groups.length - 2}`)}
              </FmText>
            ) : null}
          </View>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <FmCaps size={20} weight={900}>
            {session.sets.length}
          </FmCaps>
          <FmText style={{ fontSize: 10, color: colors.textSub }}>{L("sets", "подх.")}</FmText>
        </View>
        <View style={expanded && { transform: [{ rotate: "180deg" }] }}>
          <Icon.ChevDown s={14} c={colors.textMuted} />
        </View>
      </Pressable>

      {expanded ? (
        <View style={[styles.body, { borderTopColor: colors.border }]}>
          {session.notes ? (
            <View
              style={[
                styles.note,
                { backgroundColor: colors.bgInput, borderColor: colors.border },
              ]}
            >
              <FmCaps size={10} em={0.08} color={colors.textMuted}>
                {L("Note", "Заметка")}
              </FmCaps>
              <FmText style={{ fontSize: 13, color: colors.textSub }}>{session.notes}</FmText>
            </View>
          ) : null}
          {groups.map((group) => {
            const tint = CAT_COLOR[group.category] ?? colors.accent;
            return (
              <View key={group.exerciseId}>
                <View style={styles.groupHead}>
                  <View style={[styles.dot, { backgroundColor: tint }]} />
                  <FmCaps size={13} em={0.06} color={tint} style={{ flex: 1 }}>
                    {group.exerciseName}
                  </FmCaps>
                  <FmBadge cat={group.category} />
                </View>
                <View style={{ paddingLeft: 14 }}>
                  {group.sets.map((set, i) => (
                    <SetLine key={set.id} set={set} index={i} last={i === group.sets.length - 1} />
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      ) : null}
    </FmCard>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  icon: { width: 40, height: 40, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  badges: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 3 },
  body: { paddingTop: 12, paddingHorizontal: 16, paddingBottom: 14, gap: 12, borderTopWidth: 1 },
  note: { paddingVertical: 8, paddingHorizontal: 12, gap: 3, borderRadius: 10, borderWidth: 1 },
  groupHead: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
