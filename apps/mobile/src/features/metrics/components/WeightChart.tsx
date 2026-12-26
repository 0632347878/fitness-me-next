import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Line, Polyline } from "react-native-svg";

import { FmCaps, FmCard, FmText } from "../../../components/fm";
import { useCopy } from "../../../lib/copy";
import { formatDate, parseDay } from "../../../lib/dates";
import { useT } from "../../../lib/lang-context";
import { useTheme } from "../../../theme";

const HEIGHT = 150;
const PAD = 10;

// Weight line chart (web: recharts in metrics/page.tsx:176-215): dashed average line,
// last 30 entries, oldest first. Touch the chart to read a point.
export function WeightChart({ points }: { points: { date: string; weight: number }[] }) {
  const t = useT();
  const { colors } = useTheme();
  const { L, lang } = useCopy();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const weights = points.map((p) => p.weight);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const average = weights.reduce((a, b) => a + b, 0) / weights.length;
  const step = (width - PAD * 2) / Math.max(points.length - 1, 1);
  const x = (i: number) => PAD + i * step;
  const y = (w: number) =>
    max === min ? HEIGHT / 2 : PAD + ((max - w) / (max - min)) * (HEIGHT - PAD * 2);

  const shown = points[picked ?? -1] ?? points[points.length - 1];
  const day = (iso: string) => formatDate(parseDay(iso), "d MMM", lang);
  const kg = L("kg", "кг");

  function pick(locationX: number) {
    const index = Math.round((locationX - PAD) / step);
    setPicked(Math.min(Math.max(index, 0), points.length - 1));
  }

  return (
    <FmCard style={{ padding: 16, gap: 10 }}>
      <View style={styles.row}>
        <FmCaps size={13} em={0.06} color={colors.textMuted} style={{ flex: 1 }}>
          {t.metrics.weightHistory}
        </FmCaps>
        <FmText font="display" weight={700} style={{ fontSize: 13, color: colors.textSub }}>
          {`${L("avg", "сред.")} ${average.toFixed(1)} ${kg}`}
        </FmText>
      </View>
      <FmText font="display" weight={800} style={{ fontSize: 18, color: colors.accentRaw }}>
        {`${shown.weight} ${kg} · ${day(shown.date)}`}
      </FmText>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={L(
          `Weight from ${weights[0]} to ${weights[weights.length - 1]} kg, average ${average.toFixed(1)}`,
          `Вес от ${weights[0]} до ${weights[weights.length - 1]} кг, средний ${average.toFixed(1)}`,
        )}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={(e) => pick(e.nativeEvent.locationX)}
        onResponderMove={(e) => pick(e.nativeEvent.locationX)}
        style={{ height: HEIGHT }}
      >
        {width > 0 ? (
          <View pointerEvents="none">
            <Svg width={width} height={HEIGHT}>
              <Line
                x1={PAD}
                x2={width - PAD}
                y1={y(average)}
                y2={y(average)}
                stroke={colors.accentMid}
                strokeDasharray="4 4"
              />
              <Polyline
                points={points.map((p, i) => `${x(i)},${y(p.weight)}`).join(" ")}
                fill="none"
                stroke={colors.accentRaw}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {points.map((p, i) => (
                <Circle
                  key={p.date}
                  cx={x(i)}
                  cy={y(p.weight)}
                  r={i === picked ? 5 : 3}
                  fill={colors.accentRaw}
                />
              ))}
            </Svg>
          </View>
        ) : null}
      </View>
      <View style={styles.row}>
        <FmText style={{ fontSize: 11, color: colors.textSub }}>{day(points[0].date)}</FmText>
        <FmText style={{ fontSize: 11, color: colors.textSub }}>
          {day(points[points.length - 1].date)}
        </FmText>
      </View>
    </FmCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
});
