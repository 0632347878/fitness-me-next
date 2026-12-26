import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { fmConstants, letterSpacing, useTheme } from "../../theme";
import { FmText } from "./FmText";
import { Icon } from "./Icon";

// Port of AppHeader: apps/web/src/components/fm/index.tsx:203-226,
// styles fm.module.css:59-103. Safe-area handling belongs to ScreenLayout
// (slice 3), as the web header has none.
export function AppHeader({
  title,
  right,
  onAccountClick,
}: {
  title: string;
  right?: ReactNode;
  onAccountClick?: () => void;
}) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.bg,
          borderBottomColor: colors.borderLight,
        },
      ]}
    >
      <View style={styles.side}>
        <View style={[styles.logoDot, { backgroundColor: colors.accent }]}>
          <Icon.Bolt s={14} c={fmConstants.onAccent} />
        </View>
        <FmText
          font="display"
          weight={800}
          style={{
            fontSize: 20,
            letterSpacing: letterSpacing(0.06, 20),
            textTransform: "uppercase",
          }}
        >
          {title}
        </FmText>
      </View>
      <View style={styles.side}>
        {right}
        {onAccountClick ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Account"
            onPress={onAccountClick}
            style={[
              styles.avatarBtn,
              {
                // fm.module.css:95 linear-gradient(135deg, accent, oklch(0.62 0.22 50))
                backgroundColor: colors.accent,
                experimental_backgroundImage: `linear-gradient(135deg, ${colors.accent} 0%, ${fmConstants.accentGradientEnd} 100%)`,
                // fm.module.css:101
                boxShadow: `0 0 0 2px ${colors.bg}, 0 0 0 3.5px ${colors.accentMid}`,
              },
            ]}
          >
            <Icon.User s={16} c={fmConstants.onAccent} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // .header fm.module.css:60-68
  header: {
    paddingTop: 14,
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    flexShrink: 0,
  },
  // .headerLeft / .headerRight fm.module.css:69-73
  side: { flexDirection: "row", alignItems: "center", gap: 8 },
  // .logoDot fm.module.css:74-82
  logoDot: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  // .avatarBtn fm.module.css:91-103
  avatarBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
