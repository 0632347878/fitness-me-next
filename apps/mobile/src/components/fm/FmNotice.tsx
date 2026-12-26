import { View } from "react-native";

import { useTheme, withAlpha } from "../../theme";
import { FmText } from "./FmText";

// Inline error, read out by screen readers when it appears
// (web: OnboardingWizard.module.css .error).
export function FmNotice({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: withAlpha(colors.danger, 0.25),
        backgroundColor: withAlpha(colors.danger, 0.1),
      }}
    >
      <FmText style={{ fontSize: 13, color: colors.danger }}>{children}</FmText>
    </View>
  );
}
