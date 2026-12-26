import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@fitness-me/shared/query-keys";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import {
  FmBtn,
  FmCaps,
  FmCard,
  FmDateField,
  FmField,
  FmNotice,
  FmSheet,
  FmText,
  Icon,
} from "../../components/fm";
import { ScreenLayout } from "../../components/shell/ScreenLayout";
import { ErrorState, LoadingState } from "../../components/shell/states";
import { apiErrorMessage } from "../../features/auth/authError";
import { WeightChart } from "../../features/metrics/components/WeightChart";
import { getMetrics, logMetric, type BodyMetric } from "../../features/metrics/metrics.api";
import { useCopy } from "../../lib/copy";
import { formatDate, parseDay } from "../../lib/dates";
import { useT } from "../../lib/lang-context";
import { cleanDecimal, toNumber } from "../../lib/numbers";
import { fmConstants, useTheme } from "../../theme";

// Port of apps/web/src/app/(app)/metrics/page.tsx. The form is a sheet, and each
// history entry shows its note under the values: five columns do not fit a phone.
export default function MetricsScreen() {
  const t = useT();
  const { colors } = useTheme();
  const { L, loadFailed } = useCopy();
  const [formOpen, setFormOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const { data: metrics, isLoading, refetch } = useQuery({
    queryKey: queryKeys.metrics,
    queryFn: getMetrics,
  });

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(timer);
  }, [saved]);

  // Newest value of each metric: one entry may hold only the weight.
  const latest = (key: "weight" | "bodyFat" | "muscleMass") =>
    metrics?.find((m) => m[key] != null)?.[key];
  const points = (metrics ?? [])
    .flatMap((m) => (m.weight != null ? [{ date: m.date, weight: m.weight }] : []))
    .slice(0, 30)
    .reverse();
  const kg = L("kg", "кг");

  return (
    <ScreenLayout
      title={t.metrics.title}
      onRefresh={async () => {
        await refetch();
      }}
    >
      {isLoading ? (
        <LoadingState />
      ) : !metrics ? (
        <ErrorState {...loadFailed} onRetry={() => void refetch()} />
      ) : (
        <>
          <FmBtn onPress={() => setFormOpen(true)}>
            <Icon.Plus s={16} c={fmConstants.onAccent} />
            {t.metrics.logMeasurement}
          </FmBtn>
          {saved ? (
            <FmText
              accessibilityLiveRegion="polite"
              weight={600}
              style={{ fontSize: 13, textAlign: "center", color: colors.success }}
            >
              {t.metrics.saved}
            </FmText>
          ) : null}

          {metrics.length ? (
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Stat value={latest("weight")} unit={kg} label={t.metrics.currentWeight} />
              <Stat value={latest("bodyFat")} unit="%" label={t.metrics.bodyFat} />
              <Stat value={latest("muscleMass")} unit={kg} label={t.metrics.muscleMass} />
            </View>
          ) : (
            <FmCard style={{ padding: 20, alignItems: "center", gap: 4 }}>
              <FmCaps size={16} weight={800} color={colors.textSub}>
                {t.metrics.noWeightData}
              </FmCaps>
              <FmText style={{ fontSize: 13, textAlign: "center", color: colors.textSub }}>
                {L("Log your first measurement.", "Запиши первое измерение.")}
              </FmText>
            </FmCard>
          )}

          {points.length > 1 ? <WeightChart points={points} /> : null}

          {metrics.length ? (
            <FmCard style={{ paddingHorizontal: 16 }}>
              {metrics.map((m, i) => (
                <HistoryRow key={m.id} m={m} last={i === metrics.length - 1} />
              ))}
            </FmCard>
          ) : null}
        </>
      )}

      {formOpen ? (
        <MetricForm
          metrics={metrics ?? []}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            setSaved(true);
          }}
        />
      ) : null}
    </ScreenLayout>
  );
}

function MetricForm({
  metrics,
  onClose,
  onSaved,
}: {
  metrics: BodyMetric[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const t = useT();
  const { colors } = useTheme();
  const { L, actionFailed } = useCopy();
  const queryClient = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const [date, setDate] = useState(today);
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [muscleMass, setMuscleMass] = useState("");
  const [notes, setNotes] = useState("");

  const values = {
    weight: toNumber(weight) ?? undefined,
    bodyFat: toNumber(bodyFat) ?? undefined,
    muscleMass: toNumber(muscleMass) ?? undefined,
  };
  const fatOk = (values.bodyFat ?? 0) <= 100;
  const empty = Object.values(values).every((v) => v === undefined);
  // The API keeps one entry per day.
  const exists = metrics.some((m) => m.date.slice(0, 10) === date);

  const save = useMutation({
    mutationFn: () => logMetric({ date, ...values, notes: notes.trim() || undefined }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.metrics }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboardStats }),
      ]);
      onSaved();
    },
  });

  const number = (label: string, value: string, set: (v: string) => void, placeholder: string) => (
    <FmField
      label={label}
      wrapStyle={{ flex: 1 }}
      keyboardType="decimal-pad"
      maxLength={6}
      value={value}
      onChangeText={(v) => set(cleanDecimal(v))}
      placeholder={placeholder}
    />
  );

  return (
    <FmSheet visible onClose={onClose} closeLabel={L("Close", "Закрыть")}>
      <View style={{ gap: 14 }}>
        <FmCaps size={18} weight={800} em={0.04}>
          {t.metrics.logMeasurement}
        </FmCaps>
        <FmDateField label={t.metrics.date} value={date} max={today} onChange={setDate} />
        <View style={{ flexDirection: "row", gap: 12 }}>
          {number(t.metrics.weight, weight, setWeight, "75.5")}
          {number(t.metrics.bodyFatPct, bodyFat, setBodyFat, t.metrics.optional)}
        </View>
        <View style={{ flexDirection: "row", gap: 12 }}>
          {number(t.metrics.muscleMassKg, muscleMass, setMuscleMass, t.metrics.optional)}
          <FmField
            label={t.metrics.notes}
            wrapStyle={{ flex: 1 }}
            value={notes}
            maxLength={500}
            onChangeText={setNotes}
            placeholder={t.metrics.optional}
          />
        </View>
        {!fatOk ? (
          <FmText style={{ fontSize: 13, color: colors.danger }}>
            {L("Body fat cannot be above 100%", "Процент жира не может быть больше 100")}
          </FmText>
        ) : exists ? (
          <FmText style={{ fontSize: 12, color: colors.textSub }}>
            {L(
              "There is already an entry for this day; it will be updated.",
              "За этот день уже есть запись, она обновится.",
            )}
          </FmText>
        ) : null}
        {save.error ? <FmNotice>{apiErrorMessage(save.error, actionFailed)}</FmNotice> : null}
        <FmBtn disabled={empty || !fatOk} loading={save.isPending} onPress={() => save.mutate()}>
          {t.metrics.save}
        </FmBtn>
      </View>
    </FmSheet>
  );
}

function Stat({
  value,
  unit,
  label,
}: {
  value: number | null | undefined;
  unit: string;
  label: string;
}) {
  const { colors } = useTheme();
  return (
    <FmCard style={styles.stat}>
      <FmCaps size={10} em={0.1} color={colors.textMuted}>
        {unit}
      </FmCaps>
      <FmCaps size={26} weight={900} color={colors.accent}>
        {value ?? "—"}
      </FmCaps>
      <FmText style={{ fontSize: 11, lineHeight: 14, color: colors.textSub }}>{label}</FmText>
    </FmCard>
  );
}

function HistoryRow({ m, last }: { m: BodyMetric; last: boolean }) {
  const { colors } = useTheme();
  const { L, lang } = useCopy();
  const kg = L("kg", "кг");
  const cells = [
    { text: m.weight != null ? `${m.weight} ${kg}` : "—", color: colors.accent },
    { text: m.bodyFat != null ? `${m.bodyFat}%` : "—", color: colors.mobility },
    { text: m.muscleMass != null ? `${m.muscleMass} ${kg}` : "—", color: colors.flexibility },
  ];
  return (
    <View
      style={{
        paddingVertical: 11,
        gap: 4,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.borderLight,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <FmText style={{ flex: 1.3, fontSize: 13, color: colors.textSub }}>
          {formatDate(parseDay(m.date), "d MMM yyyy", lang)}
        </FmText>
        {cells.map((cell, i) => (
          <FmText
            key={i}
            font="display"
            weight={800}
            style={{
              flex: 1,
              fontSize: 16,
              textAlign: "right",
              color: cell.text === "—" ? colors.textMuted : cell.color,
            }}
          >
            {cell.text}
          </FmText>
        ))}
      </View>
      {m.notes ? <FmText style={{ fontSize: 12, color: colors.textSub }}>{m.notes}</FmText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, minWidth: 0, paddingVertical: 14, paddingHorizontal: 14, gap: 4 },
});
