import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";

import { FmCaps, FmPill, FmSheet, FmText } from "../../../components/fm";
import { ErrorState, LoadingState } from "../../../components/shell/states";
import { exerciseName, useCopy } from "../../../lib/copy";
import { useTheme } from "../../../theme";
import type { Exercise } from "../../exercises/exercises.api";
import { ExerciseMedia } from "../../exercises/components/ExerciseMedia";
import { useAlternatives } from "../../exercises/exercises.hooks";
import { EQUIPMENT } from "../../onboarding/onboarding.constants";
import { useUserProfile } from "../../programs/hooks/usePrograms";

type Props = {
  exerciseId: string;
  onClose: () => void;
  onSelect: (exercise: Exercise) => void;
};

// Port of apps/web/src/features/workouts/components/AlternativeDrawer.tsx. The
// caller mounts it only while it is open, so the equipment always starts at
// bodyweight and nothing is fetched for closed drawers.
export function AlternativeDrawer({ exerciseId, onClose, onSelect }: Props) {
  const { colors } = useTheme();
  const { L, lang, loadFailed } = useCopy();
  const { data: profile } = useUserProfile();
  const [equipment, setEquipment] = useState("BODYWEIGHT");
  const alternatives = useAlternatives(exerciseId, equipment);

  const options = [
    "BODYWEIGHT",
    ...(profile?.availableEquipment ?? []).filter((e) => e !== "BODYWEIGHT"),
  ];
  const label = (value: string) => {
    const option = EQUIPMENT.find((o) => o.value === value);
    return option ? option.label[lang] : value;
  };
  const injuries = profile?.injuryFlags?.length ?? 0;

  return (
    <FmSheet visible onClose={onClose} closeLabel={L("Close", "Закрыть")}>
      <FmCaps size={11} em={0.1} color={colors.textMuted}>
        {L("Swap this exercise", "Заменить упражнение")}
      </FmCaps>
      <FmCaps size={18} weight={800} style={{ marginTop: 2 }}>
        {L(`${label(equipment)} alternatives`, `Замены: ${label(equipment)}`)}
      </FmCaps>
      {options.length > 1 ? (
        <View style={styles.chips}>
          {options.map((value) => (
            <FmPill
              key={value}
              label={label(value)}
              active={value === equipment}
              onPress={() => setEquipment(value)}
            />
          ))}
        </View>
      ) : null}
      {injuries > 0 ? (
        <FmText style={{ marginTop: 8, fontSize: 11, color: colors.accent }}>
          {L(
            `Filtered around ${injuries} flagged condition${injuries > 1 ? "s" : ""}`,
            `С учётом ограничений: ${injuries}`,
          )}
        </FmText>
      ) : null}

      {alternatives.isLoading ? (
        <View style={{ height: 160 }}>
          <LoadingState />
        </View>
      ) : alternatives.isError ? (
        <ErrorState {...loadFailed} onRetry={() => void alternatives.refetch()} />
      ) : (
        <FlatList
          data={alternatives.data}
          keyExtractor={(item) => item.id}
          style={{ flexShrink: 1, marginTop: 8 }}
          ListEmptyComponent={
            <FmText style={[styles.empty, { color: colors.textSub }]}>
              {L(
                `No ${label(equipment).toLowerCase()} substitute matches this movement.`,
                "Подходящей замены с этим оборудованием нет.",
              )}
              {options.length > 1
                ? L(" Try another equipment option above.", " Попробуй другое оборудование выше.")
                : ""}
            </FmText>
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={exerciseName(item, lang)}
              onPress={() => {
                onSelect(item);
                onClose();
              }}
              style={[styles.row, { borderBottomColor: colors.borderLight }]}
            >
              <ExerciseMedia
                gifUrl={item.gifUrl}
                name={item.name}
                label={exerciseName(item, lang)}
                style={styles.thumb}
              />
              <View style={{ flex: 1 }}>
                <FmText weight={700} numberOfLines={2} style={{ fontSize: 15 }}>
                  {exerciseName(item, lang)}
                </FmText>
                <FmText style={{ marginTop: 3, fontSize: 12, color: colors.textSub }}>
                  {item.muscleGroups.slice(0, 2).join(" · ")}
                </FmText>
              </View>
              <FmText style={{ fontSize: 18, color: colors.textMuted }}>›</FmText>
            </Pressable>
          )}
        />
      )}
    </FmSheet>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 },
  empty: { paddingVertical: 24, textAlign: "center", fontSize: 14 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  thumb: { width: 56, height: 56, borderRadius: 10 },
});
