import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "../fm";
import { useSettings } from "../../lib/settings-context";
import { useTheme } from "../../theme";

// Base layout for tab screens. Web pages put an AppHeader on top of a padded
// column; here the top safe area is added above it, and the tab bar is a
// sibling (not an overlay), so no bottom padding is needed.
export function ScreenLayout({
  title,
  header,
  right,
  onRefresh,
  gap = 16,
  overlay,
  scrollKey,
  children,
}: {
  title?: string;
  header?: ReactNode;
  right?: ReactNode;
  onRefresh?: () => Promise<void>;
  gap?: number;
  /** Rendered above the scroll content (toasts). */
  overlay?: ReactNode;
  /** Scrolls to the top when it changes (pagination). */
  scrollKey?: number;
  children?: ReactNode;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { open } = useSettings();
  const scrollRef = useRef<ScrollView>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [scrollKey]);

  async function refresh() {
    if (!onRefresh) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <KeyboardAvoidingView
      // iOS uses automaticallyAdjustKeyboardInsets below; Android has no such prop and
      // does not resize the window (see (auth)/_layout.tsx).
      behavior={Platform.OS === "android" ? "padding" : undefined}
      style={[
        styles.root,
        { backgroundColor: colors.bg, paddingTop: insets.top },
      ]}
    >
      {header ??
        (title ? (
          <AppHeader title={title} right={right} onAccountClick={open} />
        ) : null)}
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={[styles.content, { gap }]}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={colors.accent}
              colors={[colors.accent]}
            />
          ) : undefined
        }
      >
        {children}
      </ScrollView>
      {overlay}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // Page content padding 16/20/20, gap 16 (web dashboard: app/(app)/dashboard/page.module.css:85,88).
  content: { paddingTop: 16, paddingBottom: 20, paddingHorizontal: 20, flexGrow: 1 },
});
