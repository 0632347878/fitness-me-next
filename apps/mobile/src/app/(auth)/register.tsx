import { Link } from "expo-router";
import { StyleSheet, View } from "react-native";

import { FmText, fmFont } from "../../components/fm";
import { Logo } from "../../features/auth/components/AuthPrimitives";
import { palettes } from "../../theme";

const c = palettes.dark;

// TEMPORARY placeholder until slice 5.1 ports RegisterForm.
// Footer copy: apps/web/src/features/auth/components/RegisterForm.tsx:150-152.
export default function Register() {
  return (
    <>
      <View style={styles.page}>
        <Logo />
      </View>
      <View style={styles.footer}>
        <FmText style={{ color: c.textSub, fontSize: 13, textAlign: "center" }}>
          {"Already have an account? "}
          <Link
            href="/login"
            style={{ color: c.accent, fontFamily: fmFont("body", 600) }}
          >
            Sign in
          </Link>
        </FmText>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: "center", paddingTop: 8 },
  footer: { paddingTop: 16, alignItems: "center" },
});
