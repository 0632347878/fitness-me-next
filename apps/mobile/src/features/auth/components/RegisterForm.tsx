import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@fitness-me/shared/auth";
import { Link } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  AccessibilityInfo,
  Pressable,
  StyleSheet,
  View,
  type TextInput,
} from "react-native";

import { FmText, fmFont } from "../../../components/fm";
import { letterSpacing, palettes, withAlpha } from "../../../theme";
import { apiErrorMessage } from "../authError";
import { useRegister } from "../hooks/useRegister";
import { FButton, FInput, GhostButton, Logo } from "./AuthPrimitives";
import { PasswordStrength } from "./PasswordStrength";
import { StepDots } from "./StepDots";

const c = palettes.dark;

// Port of apps/web/src/features/auth/components/RegisterForm.tsx and
// RegisterForm.module.css. Auth screens are always dark.
export function RegisterForm() {
  const { mutate, isPending, error } = useRegister();
  const [step, setStep] = useState<1 | 2>(1);

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  // RegisterForm.tsx:197
  const password = useWatch({ control, name: "password" }) ?? "";

  const emailRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  // RegisterForm.tsx:199-202
  async function goToStep2() {
    const ok = await trigger(["name", "email"]);
    if (ok) setStep(2);
  }

  // RegisterForm.tsx:204-208; the auth context drops `confirmPassword`.
  const submit = handleSubmit((values) => mutate(values));
  // Single guarded entry point so the return key cannot double-submit.
  const onSubmit = () => {
    if (!isPending) void submit();
  };

  // RegisterForm.tsx:210
  const apiError = error ? apiErrorMessage(error, "Registration failed") : null;

  // iOS does not announce accessibilityLiveRegion; announce explicitly.
  useEffect(() => {
    if (apiError) AccessibilityInfo.announceForAccessibility(apiError);
  }, [apiError]);

  return (
    <>
      <View style={[styles.page, step === 2 && styles.pageStep2]}>
        {/* Back button on step 2: RegisterForm.tsx:217-222 */}
        {step === 2 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => setStep(1)}
            hitSlop={8}
            style={styles.backBtn}
          >
            <FmText style={styles.backBtnText}>← Back</FmText>
          </Pressable>
        ) : null}

        {/* Hero: RegisterForm.tsx:224-239 */}
        <View style={[styles.hero, step === 2 && styles.heroStep2]}>
          {step === 1 ? <Logo /> : null}
          <View style={[styles.heroText, step === 2 && styles.heroTextStep2]}>
            {step === 2 ? <StepDots step={2} /> : null}
            <FmText
              style={[styles.stepLabel, step === 2 && styles.textLeft]}
            >
              {step === 1 ? "Step 1 of 2" : "Step 2 of 2"}
            </FmText>
            <FmText
              font="display"
              weight={900}
              accessibilityRole="header"
              style={[styles.heroTitle, step === 2 && styles.textLeft]}
            >
              {step === 1 ? "Create account" : "Set password"}
            </FmText>
            <FmText style={[styles.heroBody, step === 2 && styles.textLeft]}>
              {step === 1
                ? "Start your fitness journey today."
                : "Almost there — choose a secure password."}
            </FmText>
          </View>
        </View>

        {/* Step 1 form: RegisterForm.tsx:241-248 */}
        {step === 1 ? (
          <View style={styles.stepList}>
            <Controller
              control={control}
              name="name"
              render={({ field: { value, onChange, onBlur } }) => (
                <FInput
                  id="name"
                  label="Full name (optional)"
                  placeholder="John Doe"
                  autoComplete="name"
                  textContentType="name"
                  autoCapitalize="words"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => emailRef.current?.focus()}
                  error={errors.name?.message}
                  value={value ?? ""}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            <Controller
              control={control}
              name="email"
              render={({ field: { value, onChange, onBlur } }) => (
                <FInput
                  ref={emailRef}
                  id="email"
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  textContentType="username"
                  returnKeyType="next"
                  onSubmitEditing={() => void goToStep2()}
                  error={errors.email?.message}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            <FButton onPress={() => void goToStep2()}>CONTINUE →</FButton>
          </View>
        ) : null}

        {/* Step 2 form: RegisterForm.tsx:250-264 */}
        {step === 2 ? (
          <View style={styles.form}>
            {apiError ? (
              <View style={styles.apiError} accessibilityLiveRegion="polite">
                <FmText style={styles.apiErrorText}>{apiError}</FmText>
              </View>
            ) : null}
            <View>
              <Controller
                control={control}
                name="password"
                render={({ field: { value, onChange, onBlur } }) => (
                  <FInput
                    id="password"
                    label="Password"
                    type="password"
                    placeholder="Min. 8 characters"
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => confirmRef.current?.focus()}
                    error={errors.password?.message}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                  />
                )}
              />
              <PasswordStrength password={password} />
            </View>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { value, onChange, onBlur } }) => (
                <FInput
                  ref={confirmRef}
                  id="confirmPassword"
                  label="Confirm password"
                  type="password"
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="go"
                  onSubmitEditing={onSubmit}
                  error={errors.confirmPassword?.message}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            <View style={styles.actionsCol}>
              <FButton
                loading={isPending}
                loadingLabel="CREATING…"
                onPress={onSubmit}
              >
                CREATE ACCOUNT
              </FButton>
              <GhostButton accessibilityLabel="Back" onPress={() => setStep(1)}>← Back</GhostButton>
            </View>
          </View>
        ) : null}
      </View>

      {/* Footer: RegisterForm.tsx:267-275 */}
      <View style={styles.footer}>
        <FmText style={styles.footerText}>
          {"Already have an account? "}
          <Link href="/login" replace style={styles.footerLink}>
            Sign in
          </Link>
        </FmText>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  // RegisterForm.module.css:1-8
  page: { flex: 1, gap: 32, paddingTop: 8 },
  pageStep2: { gap: 28 },
  // :10-21 (display:flex row, content left)
  backBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  backBtnText: { color: c.textSub, fontSize: 13 },
  // :23-32
  hero: { alignItems: "center", gap: 28 },
  heroStep2: { alignItems: "flex-start", gap: 16 },
  // :33-36
  heroText: { alignItems: "center" },
  heroTextStep2: { alignItems: "flex-start" },
  textLeft: { textAlign: "left" },
  // :38-45
  stepLabel: {
    color: c.textSub,
    fontSize: 12,
    letterSpacing: letterSpacing(0.08, 12),
    textTransform: "uppercase",
    marginBottom: 4,
    textAlign: "center",
  },
  // :46-55 (line-height 1.05 * 40)
  heroTitle: {
    color: c.textPrimary,
    fontSize: 40,
    letterSpacing: letterSpacing(-0.01, 40),
    lineHeight: 42,
    textTransform: "uppercase",
    textAlign: "center",
  },
  // :56-61
  heroBody: {
    color: c.textSub,
    fontSize: 14,
    marginTop: 5,
    textAlign: "center",
  },
  // :63-67
  stepList: { gap: 20 },
  form: { gap: 20 },
  // :69-77
  apiError: {
    backgroundColor: withAlpha(c.danger, 0.12),
    borderWidth: 1,
    borderColor: withAlpha(c.danger, 0.4),
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  apiErrorText: { color: c.danger, fontSize: 13 },
  // :79-83
  actionsCol: { gap: 10 },
  // :85-88
  footer: { paddingTop: 14, alignItems: "center" },
  // :89-93
  footerText: { color: c.textSub, fontSize: 13, textAlign: "center" },
  // :94-98
  footerLink: { color: c.accent, fontFamily: fmFont("body", 600) },
});
