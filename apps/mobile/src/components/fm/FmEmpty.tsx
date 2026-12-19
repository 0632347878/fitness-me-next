import type { ComponentType, ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "../../theme";
import { FmText } from "./FmText";
import type { IconProps } from "./Icon";

// Port of FmEmpty: apps/web/src/components/fm/index.tsx:237-255,
// styles fm.module.css:123-156.
export function FmEmpty({
  icon: IconComp,
  title,
  body,
  action,
}: {
  icon: ComponentType<IconProps>;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        <IconComp s={28} c={colors.textMuted} />
      </View>
      <View style={styles.textWrap}>
        <FmText
          font="display"
          weight={800}
          style={{
            fontSize: 22,
            textTransform: "uppercase",
            marginBottom: 6,
            textAlign: "center",
          }}
        >
          {title}
        </FmText>
        <FmText
          style={{ fontSize: 13, color: colors.textSub, textAlign: "center" }}
        >
          {body}
        </FmText>
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  // .emptyWrap
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingTop: 60,
  },
  // .emptyIconWrap
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  // .emptyTextWrap { text-align: center }
  textWrap: { alignItems: "center" },
});
