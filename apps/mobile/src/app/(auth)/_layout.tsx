import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { palettes } from "../../theme";

// Port of apps/web/src/app/(auth)/layout.tsx. Auth screens are always dark
// (AuthPrimitives.module.css:1-2). The web brand panel is desktop-only
// (`hidden md:flex`), so only the form panel exists here.
// .formPanel padding 36px 24px 28px: layout.module.css:103-108, plus safe-area insets.
export default function AuthLayout() {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.page}>
      <StatusBar style="light" />
      {/* Keeps focused inputs above the keyboard (no web equivalent).
          "padding" on both platforms: Android is edge-to-edge in Expo 57, so the
          window does not resize for the keyboard. See Expo keyboard-handling guide
          (docs.expo.dev/guides/keyboard-handling). */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding"
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={[
            styles.formPanel,
            {
              paddingTop: 36 + insets.top,
              paddingBottom: 28 + insets.bottom,
              paddingLeft: 24 + insets.left,
              paddingRight: 24 + insets.right,
            },
          ]}
        >
          <Slot />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: palettes.dark.bg },
  flex: { flex: 1 },
  formPanel: { flexGrow: 1 },
});
