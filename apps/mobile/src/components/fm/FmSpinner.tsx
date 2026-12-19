import { useEffect, useState } from "react";
import { Animated, Easing, View } from "react-native";

// Spinning ring: `border` track with a coloured top arc, rotated 360deg every
// 700ms, linear, infinite. Web: fm.module.css:48-57 (button, 14/2) and
// :113-121 (page loader, 32/3), keyframes `fm-spin` in FmStyles
// (apps/web/src/components/fm/index.tsx:417).
export function FmSpinner({
  size,
  thickness,
  trackColor,
  headColor,
}: {
  size: number;
  thickness: number;
  trackColor: string;
  headColor: string;
}) {
  const [rotation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    rotation.setValue(0);
    const loop = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 700,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [rotation]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <Animated.View
      accessibilityRole="progressbar"
      style={{ width: size, height: size, transform: [{ rotate }] }}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: thickness,
          borderColor: trackColor,
          borderTopColor: headColor,
        }}
      />
    </Animated.View>
  );
}
