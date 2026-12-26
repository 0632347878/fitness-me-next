import { StyleSheet, View } from "react-native";

import { FmCaps, FmCard } from "../../../components/fm";
import { useLang, useT } from "../../../lib/lang-context";
import { useTheme } from "../../../theme";

// Sets per weekday, Monday first (web dashboard/page.tsx:29-68). Web reads
// `weeklyActivity`, which the API does not send; the caller counts it from the workouts.
export function WeeklyChart({ data }: { data: number[] }) {
  const t = useT();
  const { lang } = useLang();
  const { colors } = useTheme();
  const days = lang === "ru" ? "ПВСЧПСВ" : "MTWTFSS";
  const max = Math.max(...data, 1);
  const todayIdx = (new Date().getDay() + 6) % 7;
  const total = `${data.reduce((a, b) => a + b, 0)} ${t.dashboard.sets}`;

  return (
    <FmCard accessible accessibilityLabel={`${t.dashboard.thisWeek}: ${total}`} style={styles.card}>
      <View style={styles.top}>
        <FmCaps size={13} em={0.07} color={colors.textSub}>
          {t.dashboard.thisWeek}
        </FmCaps>
        <FmCaps size={13} color={colors.accent}>
          {total}
        </FmCaps>
      </View>
      <View style={styles.bars}>
        {data.map((value, i) => {
          const isToday = i === todayIdx;
          return (
            <View key={i} style={styles.col}>
              <View style={styles.track}>
                <View
                  style={{
                    height: value > 0 ? Math.max((value / max) * 52, 6) : 0,
                    borderRadius: 4,
                    backgroundColor: isToday ? colors.accent : colors.accentMid,
                  }}
                />
              </View>
              <FmCaps size={10} em={0.04} color={isToday ? colors.accent : colors.textMuted}>
                {days[i]}
              </FmCaps>
            </View>
          );
        })}
      </View>
    </FmCard>
  );
}

const styles = StyleSheet.create({
  card: { paddingTop: 16, paddingHorizontal: 16, paddingBottom: 12 },
  top: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  bars: { flexDirection: "row", gap: 6 },
  col: { flex: 1, alignItems: "center", gap: 5 },
  track: { width: "100%", height: 52, justifyContent: "flex-end" },
});
