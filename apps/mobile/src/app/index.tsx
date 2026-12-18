import { Text, View } from "react-native";

import { useTheme } from "../theme";

// Placeholder until the app shell lands (docs/plan/mobile-rn-plan.md, slice 3).
export default function Index() {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.bg,
      }}
    >
      <Text style={{ color: colors.textPrimary }}>
        Repwise mobile — rebuild in progress
      </Text>
    </View>
  );
}
