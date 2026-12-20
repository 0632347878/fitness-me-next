import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@fitness-me/shared/auth";
import { Link } from "expo-router";
import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { AccessibilityInfo, StyleSheet, View, type TextInput } from "react-native";

import { FmText, fmFont } from "../../../components/fm";
import { letterSpacing, palettes, withAlpha } from "../../../theme";
import { apiErrorMessage } from "../authError";
import { useLogin } from "../hooks/useLogin";
import { FButton, FInput, Logo } from "./AuthPrimitives";

const c = palettes.dark;

// Port of apps/web/src/features/auth/components/LoginForm.tsx and
// LoginForm.module.css. Auth screens are always dark.
export function LoginForm() {
  const { mutate, isPending, error } = useLogin();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const passwordRef = useRef<TextInput>(null);
  // LoginForm.tsx:15
  const apiError = error ? apiErrorMessage(error, "Login failed") : null;

  const submit = handleSubmit((values) => mutate(values));
  // Single guarded entry point so the return key cannot double-submit.
  const onSubmit = () => {
    if (!isPending) void submit();
  };

  // iOS does not announce accessibilityLiveRegion; announce explicitly.
  useEffect(() => {
    if (apiError) AccessibilityInfo.announceForAccessibility(apiError);
  }, [apiError]);

  return (
    <>
      <View style={styles.page}>
        {/* Hero: LoginForm.tsx:22-30 */}
        <View style={styles.hero}>
          <Logo />
          <View style={styles.heroText}>
            <View style={styles.heroSpacer} />
            <FmText
              font="display"
              weight={900}
              accessibilityRole="header"
              style={styles.heroTitle}
            >
              Welcome back
            </FmText>
            <FmText style={styles.heroBody}>Log in to continue your streak</FmText>
          </View>
        </View>

        {/* Form: LoginForm.tsx:32-38 */}
        <View style={styles.form}>
          {apiError ? (
            <View style={styles.apiError} accessibilityLiveRegion="polite">
              <FmText style={styles.apiErrorText}>{apiError}</FmText>
            </View>
          ) : null}
          <Controller
            control={control}
            name="email"
            render={({ field: { value, onChange, onBlur } }) => (
              <FInput
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                textContentType="username"
                placeholder="you@example.com"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => passwordRef.current?.focus()}
                error={errors.email?.message}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field: { value, onChange, onBlur } }) => (
              <FInput
                ref={passwordRef}
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                textContentType="password"
                placeholder="••••••••"
                returnKeyType="go"
                onSubmitEditing={onSubmit}
                error={errors.password?.message}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          <FButton
            loading={isPending}
            loadingLabel="SIGNING IN…"
            onPress={onSubmit}
          >
            LOG IN
          </FButton>
        </View>
      </View>

      {/* Footer: LoginForm.tsx:41-49 */}
      <View style={styles.footer}>
        <FmText style={styles.footerText}>
          {"Don't have an account? "}
          <Link href="/register" replace style={styles.footerLink}>
            Sign up
          </Link>
        </FmText>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  // LoginForm.module.css:1-6
  page: { flex: 1, gap: 40, paddingTop: 8 },
  // :9-14
  hero: { alignItems: "center", gap: 28 },
  // :15-17 (text-align: center)
  heroText: { alignItems: "center" },
  // :19-21
  heroSpacer: { height: 22 },
  // :22-31 (line-height 1.05 * 40)
  heroTitle: {
    color: c.textPrimary,
    fontSize: 40,
    letterSpacing: letterSpacing(-0.01, 40),
    lineHeight: 42,
    textTransform: "uppercase",
    textAlign: "center",
  },
  // :32-37
  heroBody: {
    color: c.textSub,
    fontSize: 14,
    marginTop: 6,
    textAlign: "center",
  },
  // :39-43
  form: { gap: 20 },
  // :45-53
  apiError: {
    backgroundColor: withAlpha(c.danger, 0.12),
    borderWidth: 1,
    borderColor: withAlpha(c.danger, 0.4),
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  apiErrorText: { color: c.danger, fontSize: 13 },
  // :55-58
  footer: { paddingTop: 16, alignItems: "center" },
  // :59-63
  footerText: { color: c.textSub, fontSize: 13, textAlign: "center" },
  // :64-68
  footerLink: { color: c.accent, fontFamily: fmFont("body", 600) },
});
