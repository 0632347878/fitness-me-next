import { View } from "react-native";

import { FmCaps } from "../../../components/fm";
import { useCopy } from "../../../lib/copy";
import { useTheme } from "../../../theme";
import type { WorkoutSet } from "../workouts.api";

// One logged set: number, weight (or bodyweight), reps.
export function SetLine({ set, index, last }: { set: WorkoutSet; index: number; last: boolean }) {
  const { colors } = useTheme();
  const { L } = useCopy();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingVertical: 7,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.border,
      }}
    >
      <FmCaps size={12} color={colors.textMuted} style={{ width: 22 }}>
        {index + 1}
      </FmCaps>
      <FmCaps size={16} weight={800} style={{ flex: 1 }}>
        {(set.weight ?? 0) > 0 ? `${set.weight} ${L("kg", "кг")}` : L("BW", "Свой вес")}
      </FmCaps>
      <FmCaps size={16} weight={800}>
        {`${set.reps ?? "—"} ${L("reps", "раз")}`}
      </FmCaps>
    </View>
  );
}
