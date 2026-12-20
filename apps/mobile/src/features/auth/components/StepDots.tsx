import { StyleSheet, View } from "react-native";

import { fmConstants, palettes } from "../../../theme";

// Port of StepDots in apps/web/src/features/auth/components/RegisterForm.tsx:57-65
// and RegisterForm.module.css:160-176 (width/colour transition 0.3s not ported).
export function StepDots({ step }: { step: 1 | 2 }) {
  return (
    <View style={styles.dots}>
      {[1, 2].map((n) => (
        <View key={n} style={[styles.dot, n <= step && styles.dotActive]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // :161-165
  dots: { flexDirection: "row", gap: 6, marginBottom: 18 },
  // :166-172
  dot: {
    height: 4,
    borderRadius: 4,
    backgroundColor: fmConstants.authInputBorder,
    width: 8,
  },
  // :173-176
  dotActive: { backgroundColor: palettes.dark.accent, width: 24 },
});
