import { StyleSheet, View } from "react-native";

import { letterSpacing, useTheme, withAlpha } from "../../theme";
import { CAT_COLOR, CAT_LABEL } from "./constants";
import { FmText } from "./FmText";

// Port of FmBadge: apps/web/src/components/fm/index.tsx:158-166,
// styles fm.module.css:1-14 (bg is 10% of the category colour).
export function FmBadge({ cat, label }: { cat: string; label?: string }) {
  const { colors } = useTheme();
  const color = CAT_COLOR[cat] ?? colors.textSub;
  const text =
    label ?? CAT_LABEL[cat] ?? cat.charAt(0) + cat.slice(1).toLowerCase();

  return (
    <View style={[styles.badge, { backgroundColor: withAlpha(color, 0.1) }]}>
      <FmText
        font="display"
        weight={600}
        style={{
          color,
          fontSize: 10,
          letterSpacing: letterSpacing(0.06, 10),
          textTransform: "uppercase",
        }}
      >
        {text}
      </FmText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    alignItems: "center",
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 100,
  },
});
