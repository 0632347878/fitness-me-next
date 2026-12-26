import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { CAT_COLOR, FmBadge, FmCaps, FmSheet, FmText } from "../../../components/fm";
import { ErrorState, LoadingState } from "../../../components/shell/states";
import { exerciseName, useCopy } from "../../../lib/copy";
import { useT } from "../../../lib/lang-context";
import { useTheme, withAlpha } from "../../../theme";
import type { Exercise } from "../exercises.api";
import { useExercise } from "../exercises.hooks";
import { ExerciseMedia } from "./ExerciseMedia";

// Port of ExerciseDetail in apps/web/src/app/(app)/exercises/page.tsx. Opens from the
// list (`initial` is already loaded) and from links to `?exerciseId=`.
export function ExerciseDetail({
  id,
  initial,
  onClose,
}: {
  id: string;
  initial?: Exercise;
  onClose: () => void;
}) {
  const t = useT();
  const { colors } = useTheme();
  const { L, lang, loadFailed } = useCopy();
  const { data, isLoading, refetch } = useExercise(id);
  const ex = data ?? initial;
  const name = ex ? exerciseName(ex, lang) : "";
  const tint = ex ? (CAT_COLOR[ex.category] ?? colors.accentRaw) : colors.accentRaw;

  return (
    <FmSheet visible onClose={onClose} closeLabel={L("Close", "Закрыть")}>
      {!ex ? (
        <View style={{ height: 260 }}>
          {isLoading ? (
            <LoadingState />
          ) : (
            <ErrorState {...loadFailed} onRetry={() => void refetch()} />
          )}
        </View>
      ) : (
        <>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1, gap: 8 }}>
              <FmCaps accessibilityRole="header" size={22} weight={900} em={0.02}>
                {name}
              </FmCaps>
              <View style={styles.wrap}>
                <FmBadge cat={ex.category} />
                {ex.equipment.length ? (
                  <FmText style={{ fontSize: 12, color: colors.textSub }}>
                    {ex.equipment.join(", ").replace(/_/g, " ").toLowerCase()}
                  </FmText>
                ) : null}
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={L("Close exercise details", "Закрыть описание упражнения")}
              hitSlop={8}
              onPress={onClose}
              style={[
                styles.close,
                { backgroundColor: colors.bgInput, borderColor: colors.border },
              ]}
            >
              <FmText style={{ fontSize: 14, color: colors.textSub }}>✕</FmText>
            </Pressable>
          </View>

          <ScrollView
            style={{ flexShrink: 1 }}
            contentContainerStyle={{ gap: 16, paddingVertical: 16 }}
          >
            {ex.gifUrl ? (
              <Section title={t.exercises.demonstration}>
                <ExerciseMedia
                  animated
                  gifUrl={ex.gifUrl}
                  name={ex.name}
                  label={`${name}: ${t.exercises.demonstration}`}
                  contentFit="contain"
                  style={styles.media}
                />
              </Section>
            ) : null}
            {ex.muscleGroups.length ? (
              <Section title={t.exercises.muscleGroups}>
                <View style={styles.wrap}>
                  {ex.muscleGroups.map((m) => (
                    <Tag key={m} label={m} color={tint} />
                  ))}
                </View>
              </Section>
            ) : null}
            {ex.difficulty ? (
              <Section title={t.exercises.difficulty}>
                <View style={styles.wrap}>
                  <Tag label={ex.difficulty} color={tint} />
                </View>
              </Section>
            ) : null}
            {ex.instructions ? (
              <Section title={t.exercises.instructions}>
                <FmText style={{ fontSize: 14, lineHeight: 23, color: colors.textSub }}>
                  {ex.instructions}
                </FmText>
              </Section>
            ) : null}
          </ScrollView>
        </>
      )}
    </FmSheet>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <FmCaps size={11} em={0.1} color={colors.textMuted}>
        {title}
      </FmCaps>
      {children}
    </View>
  );
}

function Tag({ label, color }: { label: string; color: string }) {
  return (
    <View
      style={[
        styles.tag,
        { backgroundColor: withAlpha(color, 0.12), borderColor: withAlpha(color, 0.25) },
      ]}
    >
      <FmCaps size={12} weight={600} em={0.06} color={color}>
        {label}
      </FmCaps>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", gap: 12, paddingBottom: 14, borderBottomWidth: 1 },
  wrap: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 },
  close: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  media: { height: 220, borderRadius: 14 },
  tag: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: 100, borderWidth: 1 },
});
