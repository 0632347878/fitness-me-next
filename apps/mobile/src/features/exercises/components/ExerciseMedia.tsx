import { Image, type ImageContentFit } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { FmText } from "../../../components/fm";
import { useTheme } from "../../../theme";
import { exerciseFrames } from "../media";

const FRAME_MS = 1650; // web ExerciseGif.tsx

// Exercise picture with a fallback. `animated` alternates the start and finish
// frames; lists show only the start frame.
export function ExerciseMedia({
  gifUrl,
  name,
  label,
  animated = false,
  contentFit = "cover",
  style,
}: {
  gifUrl: string | null | undefined;
  name?: string | null;
  label: string;
  animated?: boolean;
  contentFit?: ImageContentFit;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const [failed, setFailed] = useState<string | null>(null);
  const [showFinish, setShowFinish] = useState(false);
  const frames = exerciseFrames(gifUrl, name);
  const finish = animated && !reduceMotion ? (frames?.finish ?? null) : null;

  useEffect(() => {
    if (!finish) return;
    const timer = setInterval(() => setShowFinish((v) => !v), FRAME_MS);
    return () => clearInterval(timer);
  }, [finish]);

  const source = finish && showFinish && failed !== finish ? finish : frames?.start;
  return (
    <View style={[styles.wrap, { backgroundColor: colors.bgInput }, style]}>
      {source && failed !== source ? (
        <Image
          source={source}
          accessibilityLabel={label}
          contentFit={contentFit}
          transition={animated ? 500 : 0}
          onError={() => setFailed(source)}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <FmText style={{ fontSize: 22, lineHeight: 28, opacity: 0.7 }}>🏋️</FmText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: "hidden", alignItems: "center", justifyContent: "center" },
});
