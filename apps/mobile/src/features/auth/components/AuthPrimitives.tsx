import { useState, type ReactNode, type Ref } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { FmSpinner } from "../../../components/fm/FmSpinner";
import { FmText, fmFont } from "../../../components/fm/FmText";
import { fmConstants, letterSpacing, palettes } from "../../../theme";

// Port of apps/web/src/features/auth/components/AuthPrimitives.tsx.
// Auth screens are always dark by design, independent of the theme toggle
// (AuthPrimitives.module.css:1-2), so these use the dark palette directly.
const c = palettes.dark;

// AuthPrimitives.tsx:7-14, css:4-29
export function Logo() {
  return (
    <View style={styles.logo}>
      <View style={styles.logoIcon}>
        {/* Emoji in the system font, as on web. */}
        <Text style={styles.logoGlyph}>⚡</Text>
      </View>
      <FmText
        font="display"
        weight={800}
        style={{
          color: c.textPrimary,
          fontSize: 26,
          letterSpacing: letterSpacing(0.08, 26),
          textTransform: "uppercase",
        }}
      >
        REPWISE
      </FmText>
    </View>
  );
}

// AuthPrimitives.tsx:16-47, css:31-84. The web version takes react-hook-form's
// `registration`; here the screen passes value / onChangeText / onBlur.
export function FInput({
  id,
  label,
  type = "text",
  placeholder,
  error,
  autoComplete,
  autoCapitalize,
  textContentType,
  returnKeyType,
  onSubmitEditing,
  submitBehavior,
  ref,
  value,
  onChangeText,
  onBlur,
}: {
  id: string;
  label?: string;
  type?: "text" | "email" | "password";
  placeholder?: string;
  error?: string;
  autoComplete?: TextInputProps["autoComplete"];
  autoCapitalize?: TextInputProps["autoCapitalize"];
  textContentType?: TextInputProps["textContentType"];
  returnKeyType?: TextInputProps["returnKeyType"];
  onSubmitEditing?: TextInputProps["onSubmitEditing"];
  submitBehavior?: TextInputProps["submitBehavior"];
  ref?: Ref<TextInput>;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
}) {
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState(false);
  const isPassword = type === "password";

  // css:62-63: error border, then :focus which comes later and wins.
  const borderColor = focused
    ? c.accent
    : error
      ? c.danger
      : fmConstants.authInputBorder;

  return (
    <View style={styles.fieldWrap}>
      {label ? (
        <FmText
          font="display"
          weight={600}
          style={{
            color: c.textSub,
            fontSize: 12,
            letterSpacing: letterSpacing(0.1, 12),
            textTransform: "uppercase",
          }}
        >
          {label}
        </FmText>
      ) : null}
      <View>
        <TextInput
          ref={ref}
          nativeID={id}
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          placeholder={placeholder}
          placeholderTextColor={fmConstants.placeholder}
          autoComplete={autoComplete}
          textContentType={textContentType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          submitBehavior={submitBehavior}
          keyboardType={type === "email" ? "email-address" : "default"}
          autoCapitalize={
            autoCapitalize ?? (type === "text" ? "sentences" : "none")
          }
          autoCorrect={false}
          secureTextEntry={isPassword && !show}
          style={[
            styles.input,
            { borderColor, fontFamily: fmFont("body", 400) },
            isPassword && styles.inputPassword,
          ]}
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={show ? "Hide password" : "Show password"}
            onPress={() => setShow((v) => !v)}
            hitSlop={16}
            style={styles.toggleVisibility}
          >
            <Text style={styles.toggleGlyph}>{show ? "○" : "●"}</Text>
          </Pressable>
        ) : null}
      </View>
      {/* always reserve space so layout doesn't shift */}
      <FmText
        accessibilityLiveRegion="polite"
        style={{ color: c.danger, fontSize: 11, minHeight: 16 }}
      >
        {error ?? ""}
      </FmText>
    </View>
  );
}

// AuthPrimitives.tsx:49-62, css:86-119
export function FButton({
  children,
  loading,
  onPress,
  loadingLabel = "",
}: {
  children: ReactNode;
  loading?: boolean;
  onPress?: () => void;
  loadingLabel?: string;
}) {
  const labelStyle = {
    color: fmConstants.onAccent,
    fontSize: 17,
    letterSpacing: letterSpacing(0.06, 17),
    textTransform: "uppercase" as const,
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(loading), busy: Boolean(loading) }}
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        loading && styles.btnDisabled,
        pressed && !loading && styles.btnPressed,
      ]}
    >
      {loading ? (
        <View style={styles.btnLoading}>
          <FmSpinner
            size={16}
            thickness={2}
            trackColor={fmConstants.onAccent}
            headColor="transparent"
          />
          {loadingLabel ? (
            <FmText font="display" weight={700} style={labelStyle}>
              {loadingLabel}
            </FmText>
          ) : null}
        </View>
      ) : typeof children === "string" ? (
        <FmText font="display" weight={700} style={labelStyle}>
          {children}
        </FmText>
      ) : (
        children
      )}
    </Pressable>
  );
}

// AuthPrimitives.tsx:64-70, css:121-134
export function GhostButton({
  children,
  onPress,
  accessibilityLabel,
}: {
  children: ReactNode;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={styles.ghostBtn}
    >
      {typeof children === "string" ? (
        <FmText style={{ color: c.textSub, fontSize: 15 }}>{children}</FmText>
      ) : (
        children
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // css:4-21
  logo: { alignItems: "center", gap: 6 },
  logoIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: c.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  logoGlyph: { fontSize: 26, color: fmConstants.onAccent },

  // css:32-36
  fieldWrap: { gap: 6 },
  // css:48-61
  input: {
    width: "100%",
    backgroundColor: c.bgInput,
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: c.textPrimary,
  },
  inputPassword: { paddingRight: 44 },
  // css:65-77
  toggleVisibility: {
    position: "absolute",
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  toggleGlyph: { color: c.textSub, fontSize: 16, lineHeight: 16 },

  // css:87-103
  btn: {
    width: "100%",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: c.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  btnDisabled: { opacity: 0.45 },
  btnPressed: { transform: [{ scale: 0.98 }] },
  // css:105-110
  btnLoading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  // css:122-133
  ghostBtn: {
    width: "100%",
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: fmConstants.authInputBorder,
    alignItems: "center",
    justifyContent: "center",
  },
});
