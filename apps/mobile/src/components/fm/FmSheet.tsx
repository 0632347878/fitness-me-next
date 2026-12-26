import { useEffect, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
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

import { fmConstants, useTheme } from "../../theme";

// Bottom sheet for the web drawers, modals and dropdowns. Closes on the backdrop,
// the Android back button and the caller's own controls. Content that can be long
// brings its own ScrollView or FlatList; the sheet caps the height.
export function FmSheet({
  visible,
  onClose,
  closeLabel,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  /** Translated label of the backdrop button for screen readers. */
  closeLabel: string;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(0);
    if (visible) {
      progress.set(
        withTiming(1, { duration: 220, easing: Easing.bezier(0.22, 1, 0.36, 1) }),
      );
    }
  }, [visible, progress]);
  const panelAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * 320 }],
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.root}
        behavior="padding"
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: fmConstants.backdrop }]}
        />
        <Animated.View
          style={[
            styles.panel,
            {
              maxHeight: height * 0.86,
              paddingBottom: 16 + insets.bottom,
              backgroundColor: colors.bgCard,
              borderColor: colors.border,
            },
            panelAnim,
          ]}
        >
          <View style={[styles.grip, { backgroundColor: colors.border }]} />
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  panel: {
    // Gives way to the keyboard instead of sliding off the top of the screen.
    flexShrink: 1,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  grip: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, marginBottom: 14 },
});
