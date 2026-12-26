import { useEffect } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Line, Path, Polyline } from "react-native-svg";

import { FmText } from "../fm";
import { DangerZone } from "../../features/settings/components/DangerZone";
import { useAuth } from "../../lib/auth-context";
import { useLang, useT } from "../../lib/lang-context";
import { useSettings } from "../../lib/settings-context";
import { fmConstants, letterSpacing, useTheme } from "../../theme";
import { SegmentedControl } from "./SegmentedControl";

// apps/web/src/features/settings/components/AccountPopup.tsx:10-18
function CloseIcon({ color }: { color: string }) {
  return (
    <Svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    >
      <Line x1="18" y1="6" x2="6" y2="18" />
      <Line x1="6" y1="6" x2="18" y2="18" />
    </Svg>
  );
}

// AccountPopup.tsx:20-27
function LogoutIcon({ color }: { color: string }) {
  return (
    <Svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <Polyline points="16 17 21 12 16 7" />
      <Line x1="21" y1="12" x2="9" y2="12" />
    </Svg>
  );
}

// Port of AccountPopup (AccountPopup.tsx:29-111, AccountPopup.module.css) as a
// right-side sheet. Gaps vs web: no 2px backdrop blur and no plan badge (payments stay
// web-only, docs/plan/mobile-slice-4-api.md).
export function AccountSheet() {
  const { isOpen, close } = useSettings();
  const { logout } = useAuth();
  const { lang, setLang, loading } = useLang();
  const { theme, setTheme, colors } = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.min(360, windowWidth);
  const labels = t.settings;

  // fm-slideInRight 0.22s cubic-bezier(0.22, 1, 0.36, 1): translateX 100% -> 0, opacity 0.6 -> 1
  const progress = useSharedValue(0);
  useEffect(() => {
    if (isOpen) {
      progress.set(0);
      progress.set(
        withTiming(1, {
          duration: 220,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        }),
      );
    } else {
      progress.set(0);
    }
  }, [isOpen, progress]);

  const panelAnim = useAnimatedStyle(() => ({
    opacity: 0.6 + 0.4 * progress.value,
    transform: [{ translateX: (1 - progress.value) * width }],
  }));

  async function handleLogout() {
    close();
    await logout();
  }

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={labels.title}
        onPress={close}
        style={[StyleSheet.absoluteFill, { backgroundColor: fmConstants.backdrop }]}
      />
      <Animated.View
        style={[
          styles.panel,
          {
            width,
            backgroundColor: colors.bgCard,
            borderLeftColor: colors.border,
            boxShadow: `-12px 0 40px ${fmConstants.panelShadow}`,
          },
          panelAnim,
        ]}
      >
        <View
          style={[
            styles.header,
            { borderBottomColor: colors.border, paddingTop: 18 + insets.top },
          ]}
        >
          <FmText
            font="display"
            weight={800}
            style={{
              fontSize: 20,
              letterSpacing: letterSpacing(0.06, 20),
              textTransform: "uppercase",
            }}
          >
            {labels.title}
          </FmText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={close}
            style={[
              styles.closeBtn,
              { backgroundColor: colors.bgInput, borderColor: colors.border },
            ]}
          >
            <CloseIcon color={colors.textSub} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <SectionLabel>{labels.language}</SectionLabel>
            <SegmentedControl
              value={lang}
              onChange={setLang}
              disabled={loading}
              options={[
                { value: "en", label: "EN", emoji: "🇬🇧" },
                { value: "ru", label: "RU", emoji: "🇷🇺" },
              ]}
            />
          </View>

          <View style={styles.section}>
            <SectionLabel>{labels.appearance}</SectionLabel>
            <SegmentedControl
              value={theme}
              onChange={setTheme}
              options={[
                { value: "dark", label: labels.themeDark, emoji: "🌙" },
                { value: "light", label: labels.themeLight, emoji: "☀️" },
              ]}
            />
          </View>

          <View style={styles.section}>
            <SectionLabel>{labels.dangerZone}</SectionLabel>
            <DangerZone />
          </View>

          {/* TODO: legal links (Terms, Privacy, Refund policy, contacts) once the
              web legal pages exist.
          <View style={styles.section}>
            <SectionLabel>...</SectionLabel>
          </View>
          */}
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              borderTopColor: colors.border,
              paddingBottom: 16 + insets.bottom,
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            onPress={handleLogout}
            style={[styles.logoutBtn, { borderColor: colors.border }]}
          >
            <LogoutIcon color={colors.textSub} />
            <FmText
              font="display"
              weight={700}
              style={{
                color: colors.textSub,
                fontSize: 15,
                letterSpacing: letterSpacing(0.06, 15),
                textTransform: "uppercase",
              }}
            >
              {labels.logout}
            </FmText>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

// .sectionLabel
function SectionLabel({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <FmText
      font="display"
      weight={700}
      style={{
        color: colors.textMuted,
        fontSize: 11,
        letterSpacing: letterSpacing(0.1, 11),
        textTransform: "uppercase",
      }}
    >
      {children}
    </FmText>
  );
}

const styles = StyleSheet.create({
  // .panel
  panel: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    borderLeftWidth: 1,
  },
  // .header
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
  },
  // .closeBtn
  closeBtn: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  // .content
  content: { padding: 20, gap: 28 },
  // .section
  section: { gap: 12 },
  // .footer
  footer: { paddingTop: 16, paddingHorizontal: 20, borderTopWidth: 1 },
  // .logoutBtn
  logoutBtn: {
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderWidth: 1.5,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
});
