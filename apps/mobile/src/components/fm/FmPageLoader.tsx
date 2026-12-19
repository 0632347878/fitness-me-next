import { StyleSheet, View } from "react-native";

import { useTheme } from "../../theme";
import { FmSpinner } from "./FmSpinner";

// Port of FmPageLoader: apps/web/src/components/fm/index.tsx:228-235,
// styles fm.module.css:105-121.
export function FmPageLoader() {
  const { colors } = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <FmSpinner
        size={32}
        thickness={3}
        trackColor={colors.border}
        headColor={colors.accentRaw}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center" },
});
