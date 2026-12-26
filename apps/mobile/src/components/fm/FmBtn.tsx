import {
  Children,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { palettes, fmConstants, letterSpacing, useTheme } from "../../theme";
import { FmColorContext } from "./colorContext";
import { FmSpinner } from "./FmSpinner";
import { FmText } from "./FmText";

export type BtnVariant = "primary" | "ghost" | "danger" | "muted";
export type BtnSize = "sm" | "md" | "lg";

// fm.module.css:39-41 `.btnSm/.btnMd/.btnLg`
const SIZES: Record<
  BtnSize,
  { paddingVertical: number; paddingHorizontal: number; fontSize: number }
> = {
  sm: { paddingVertical: 7, paddingHorizontal: 14, fontSize: 13 },
  md: { paddingVertical: 11, paddingHorizontal: 20, fontSize: 15 },
  lg: { paddingVertical: 15, paddingHorizontal: 24, fontSize: 17 },
};

// Unwraps Fragments (recursively) so strings inside them are styled too.
// `Children.toArray` assigns stable keys; nested keys are kept distinct by
// prefixing the parent key.
function flattenChildren(children: ReactNode, prefix = ""): ReactNode[] {
  return Children.toArray(children).flatMap((child) => {
    if (isValidElement(child) && child.type === Fragment) {
      const el = child as ReactElement<{ children?: ReactNode }>;
      return flattenChildren(el.props.children, `${prefix}${String(el.key)}/`);
    }
    if (isValidElement(child) && prefix) {
      return [{ ...child, key: `${prefix}${String(child.key)}` }];
    }
    return [child];
  });
}

// Port of FmBtn: apps/web/src/components/fm/index.tsx:158-201,
// styles fm.module.css:17-57.
export function FmBtn({
  children,
  onPress,
  variant = "primary",
  size = "md",
  disabled,
  loading,
  style,
  accessibilityLabel,
}: {
  children: ReactNode;
  onPress?: () => void;
  variant?: BtnVariant;
  size?: BtnSize;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  const isDisabled = Boolean(disabled || loading);
  const { paddingVertical, paddingHorizontal, fontSize } = SIZES[size];

  // fm.module.css:43-46
  const variantStyle: Record<
    BtnVariant,
    { backgroundColor: string; color: string; borderWidth?: number; borderColor?: string }
  > = {
    primary: { backgroundColor: colors.accent, color: fmConstants.onAccent },
    ghost: {
      backgroundColor: "transparent",
      color: colors.textPrimary,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    // White on red in both themes (web turns dark in the light one).
    danger: { backgroundColor: colors.danger, color: palettes.dark.textPrimary },
    muted: { backgroundColor: colors.bgInput, color: colors.textPrimary },
  };
  const { color, ...surface } = variantStyle[variant];

  // Strings (and numbers) become uppercase display text; elements (icons,
  // custom text) are rendered as passed.
  const content = flattenChildren(children).map((child, i) => {
    if (typeof child === "string" || typeof child === "number") {
      return (
        <FmText
          key={`t${i}`}
          font="display"
          weight={700}
          style={{
            color,
            fontSize,
            letterSpacing: letterSpacing(0.05, fontSize),
            textTransform: "uppercase",
          }}
        >
          {child}
        </FmText>
      );
    }
    return isValidElement(child) ? child : null;
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        { paddingVertical, paddingHorizontal },
        surface,
        // .btn:disabled opacity .45 (loading disables the web button too)
        isDisabled && styles.disabled,
        // .btn:not(:disabled):active scale .97
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      <FmColorContext.Provider value={color}>
        {loading ? (
          <FmSpinner
            size={14}
            thickness={2}
            trackColor={fmConstants.spinnerTrack}
            headColor={variant === "primary" ? fmConstants.onAccent : colors.textPrimary}
          />
        ) : (
          <View style={styles.row}>{content}</View>
        )}
      </FmColorContext.Provider>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // .btn: fm.module.css:17-30
  btn: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  disabled: { opacity: 0.45 },
  pressed: { transform: [{ scale: 0.97 }] },
});
