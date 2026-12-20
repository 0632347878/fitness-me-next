import { Link } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { FmText, fmFont } from "../../components/fm";
import {
  FButton,
  FInput,
  Logo,
} from "../../features/auth/components/AuthPrimitives";
import { useAuth } from "../../lib/auth-context";
import { letterSpacing, palettes, withAlpha } from "../../theme";

const c = palettes.dark;

// TEMPORARY placeholder until slice 5.1 ports LoginForm (no zod / react-hook-form).
// Copy and styles: apps/web/src/features/auth/components/LoginForm.tsx:24-48,
// LoginForm.module.css.
export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    setError(null);
    try {
      await login({ email, password });
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Login failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <View style={styles.page}>
        <View style={styles.hero}>
          <Logo />
          <View style={styles.heroText}>
            <View style={styles.heroSpacer} />
            <FmText
              font="display"
              weight={900}
              style={{
                color: c.textPrimary,
                fontSize: 40,
                lineHeight: 42,
                letterSpacing: letterSpacing(-0.01, 40),
                textTransform: "uppercase",
                textAlign: "center",
              }}
            >
              Welcome back
            </FmText>
            <FmText
              style={{
                color: c.textSub,
                fontSize: 14,
                marginTop: 6,
                textAlign: "center",
              }}
            >
              Log in to continue your streak
            </FmText>
          </View>
        </View>

        <View style={styles.form}>
          {error ? (
            <View style={styles.apiError}>
              <FmText style={{ color: c.danger, fontSize: 13 }}>{error}</FmText>
            </View>
          ) : null}
          <FInput
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
          />
          <FInput
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
          />
          <FButton
            loading={pending}
            loadingLabel="SIGNING IN…"
            onPress={submit}
          >
            LOG IN
          </FButton>
        </View>
      </View>

      <View style={styles.footer}>
        <FmText style={{ color: c.textSub, fontSize: 13, textAlign: "center" }}>
          {"Don't have an account? "}
          <Link
            href="/register"
            style={{ color: c.accent, fontFamily: fmFont("body", 600) }}
          >
            Sign up
          </Link>
        </FmText>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  // LoginForm.module.css .page
  page: { flex: 1, gap: 40, paddingTop: 8 },
  hero: { alignItems: "center", gap: 28 },
  heroText: { alignItems: "center" },
  heroSpacer: { height: 22 },
  form: { gap: 20 },
  apiError: {
    backgroundColor: withAlpha(c.danger, 0.12),
    borderWidth: 1,
    borderColor: withAlpha(c.danger, 0.4),
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  footer: { paddingTop: 16, alignItems: "center" },
});
