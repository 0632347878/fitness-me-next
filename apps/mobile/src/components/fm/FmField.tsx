import { useState } from "react";
import { TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";

import { useTheme } from "../../theme";
import { FmCaps } from "./FmCaps";
import { fmFont } from "./FmText";

// Labelled text input (web: metrics DarkInput, onboarding and program inputs).
export function FmField({
  label,
  wrapStyle,
  style,
  ...input
}: TextInputProps & { label: string; wrapStyle?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[{ gap: 6 }, wrapStyle]}>
      <FmCaps size={11} em={0.1} color={colors.textMuted}>
        {label}
      </FmCaps>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        {...input}
        onFocus={(event) => {
          setFocused(true);
          input.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          input.onBlur?.(event);
        }}
        style={[
          {
            paddingVertical: 10,
            paddingHorizontal: 12,
            borderRadius: 10,
            borderWidth: 1.5,
            borderColor: focused ? colors.accent : colors.border,
            backgroundColor: colors.bgInput,
            color: colors.textPrimary,
            fontFamily: fmFont("body", 400),
            fontSize: 14,
          },
          style,
        ]}
      />
    </View>
  );
}
