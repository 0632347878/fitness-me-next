import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { FmCaps, FmText, Icon, fmFont } from "../../../components/fm";
import { useCopy } from "../../../lib/copy";
import { cleanDecimal, cleanInteger } from "../../../lib/numbers";
import { useTheme, withAlpha } from "../../../theme";

export type RowState = {
  id: number;
  setNumber: number;
  // Kept as typed, so "72." does not lose its dot; parsed when logged.
  weight: string;
  reps: string;
  done: boolean;
  // Typed by the user, as opposed to pre-filled: saved on Finish even without the check.
  touched: boolean;
};

// Port of SetRow (SetLogger.tsx:44-110). Two changes for touch: a filled row shows a
// check to confirm it (web shows a dash), and tapping a confirmed row reopens it
// instead of deleting it.
export function SetRow({
  row,
  index,
  onChange,
  onRemove,
}: {
  row: RowState;
  index: number;
  onChange: (row: RowState) => void;
  onRemove: () => void;
}) {
  const { colors } = useTheme();
  const { L } = useCopy();
  const filled = Boolean(row.weight || row.reps);
  const setName = L(`Set ${index + 1}`, `Подход ${index + 1}`);

  const input = (field: "weight" | "reps", unit: string, width: number) => (
    <View style={styles.group}>
      <TextInput
        accessibilityLabel={`${setName}, ${unit}`}
        value={row[field]}
        onChangeText={(text) =>
          onChange({
            ...row,
            [field]: field === "weight" ? cleanDecimal(text) : cleanInteger(text),
            done: false,
            touched: true,
          })
        }
        keyboardType={field === "weight" ? "decimal-pad" : "number-pad"}
        maxLength={field === "weight" ? 6 : 4}
        selectTextOnFocus
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        style={[styles.input, { width, color: colors.textPrimary }]}
      />
      <FmText style={{ fontSize: 12, color: colors.textMuted }}>{unit}</FmText>
    </View>
  );

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: row.done ? withAlpha(colors.success, 0.06) : colors.bgCard,
          borderColor: row.done ? withAlpha(colors.success, 0.25) : colors.border,
        },
      ]}
    >
      <FmCaps size={13} color={colors.textMuted} style={{ width: 18, textAlign: "center" }}>
        {index + 1}
      </FmCaps>
      {input("weight", L("kg", "кг"), 68)}
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      {input("reps", L("reps", "раз"), 52)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          row.done
            ? L(`Edit ${setName}`, `Изменить: ${setName}`)
            : filled
              ? L(`Confirm ${setName}`, `Подтвердить: ${setName}`)
              : L(`Remove ${setName}`, `Удалить: ${setName}`)
        }
        accessibilityState={{ selected: row.done }}
        hitSlop={6}
        onPress={() => (filled ? onChange({ ...row, done: !row.done, touched: false }) : onRemove())}
        style={[
          styles.action,
          { backgroundColor: row.done ? withAlpha(colors.success, 0.15) : colors.bgInput },
        ]}
      >
        {filled ? (
          <Icon.Check s={14} c={row.done ? colors.success : colors.textSub} />
        ) : (
          <FmText style={{ fontSize: 18, lineHeight: 22, color: colors.textMuted }}>—</FmText>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 56,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  group: { flex: 1, flexDirection: "row", alignItems: "center", gap: 4 },
  input: { fontFamily: fmFont("display", 800), fontSize: 24, paddingVertical: 6 },
  divider: { width: 1, height: 28 },
  action: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
