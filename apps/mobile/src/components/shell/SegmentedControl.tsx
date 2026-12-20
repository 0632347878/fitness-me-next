import { Pressable, StyleSheet, Text, View } from "react-native";

import { FmText } from "../fm";
import { fmConstants, letterSpacing, useTheme } from "../../theme";

type Option<T extends string> = {
  value: T;
  label: string;
  emoji?: string;
};

// Port of apps/web/src/features/settings/components/SegmentedControl.tsx,
// styles SegmentedControl.module.css:1-44.
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  disabled,
}: {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.track,
        { backgroundColor: colors.bgInput, borderColor: colors.border },
      ]}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active, disabled: Boolean(disabled) }}
            disabled={disabled}
            onPress={() => onChange(opt.value)}
            style={[
              styles.option,
              active && { backgroundColor: colors.accent },
              disabled && styles.optionDisabled,
            ]}
          >
            {opt.emoji ? <Text style={styles.emoji}>{opt.emoji}</Text> : null}
            <FmText
              font="display"
              weight={800}
              style={{
                color: active ? fmConstants.onAccent : colors.textSub,
                fontSize: 14,
                letterSpacing: letterSpacing(0.08, 14),
                textTransform: "uppercase",
              }}
            >
              {opt.label}
            </FmText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // .track
  track: {
    flexDirection: "row",
    gap: 8,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
  },
  // .option
  option: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  // .optionDisabled
  optionDisabled: { opacity: 0.5 },
  // .emoji
  emoji: { fontSize: 16, lineHeight: 16 },
});
