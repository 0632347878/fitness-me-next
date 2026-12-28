import { localizeProgram } from "@fitness-me/shared/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@fitness-me/shared/query-keys";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FmBtn, FmCaps, FmDateField, FmField, FmNotice, FmPill, FmText } from "../../../components/fm";
import { ErrorState, LoadingState } from "../../../components/shell/states";
import { useAuth } from "../../../lib/auth-context";
import { useCopy } from "../../../lib/copy";
import { cleanDecimal, cleanInteger, toNumber } from "../../../lib/numbers";
import { fmConstants, useTheme } from "../../../theme";
import { USER_PROFILE_KEY } from "../../programs/hooks/usePrograms";
import { apiErrorMessage } from "../../auth/authError";
import { generatePlan } from "../../plans/plans.api";
import {
  assignProgram,
  getRecommendedPrograms,
  getUserProfile,
  updateUserProfile,
  type ExperienceLevel,
  type RecommendedProgram,
} from "../../programs/programs.api";
import {
  DAYS_PER_WEEK,
  EQUIPMENT,
  INJURIES,
  LEVELS,
  SPORTS,
  type Localized,
} from "../onboarding.constants";

const STEPS = [
  "sport",
  "level",
  "body",
  "days",
  "equipment",
  "injuries",
  "date",
  "program",
] as const;
type StepId = (typeof STEPS)[number];

const TITLES: Record<StepId, Localized> = {
  sport: { en: "Your sport", ru: "Твой спорт" },
  level: { en: "Experience level", ru: "Уровень подготовки" },
  body: { en: "Height & weight", ru: "Рост и вес" },
  days: { en: "Days per week", ru: "Дней в неделю" },
  equipment: { en: "Available equipment", ru: "Доступное оборудование" },
  injuries: { en: "Injuries & limitations", ru: "Ограничения и травмы" },
  date: { en: "Target date", ru: "Дата события" },
  program: { en: "Choose a program", ru: "Выбери программу" },
};

type Draft = {
  sport: string | null;
  experienceLevel: ExperienceLevel | null;
  height: string;
  weight: string;
  daysPerWeek: number | null;
  availableEquipment: string[];
  injuryFlags: string[];
  targetDate: string | null;
};

const EMPTY: Draft = {
  sport: null,
  experienceLevel: null,
  height: "",
  weight: "",
  daysPerWeek: null,
  availableEquipment: [],
  injuryFlags: [],
  targetDate: null,
};

// Limits of the web inputs and of UpdateProfileDto. Empty is allowed.
const inRange = (text: string, min: number, max: number) => {
  const value = toNumber(text);
  return value === null || (value >= min && value <= max);
};

// Port of apps/web/src/features/onboarding/components/OnboardingWizard.tsx.
export function OnboardingWizard() {
  const queryClient = useQueryClient();
  const { logout } = useAuth();
  const { colors } = useTheme();
  const { L, lang, loadFailed, actionFailed } = useCopy();
  const insets = useSafeAreaInsets();

  const [stepIdx, setStepIdx] = useState(0);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [programId, setProgramId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const step = STEPS[stepIdx];
  const isLast = step === "program";
  const text = (o: Localized) => (lang === "ru" ? o.ru : o.en);

  const recommendations = useQuery({
    queryKey: queryKeys.programs.onboardingRecommend(
      draft.experienceLevel,
      draft.sport,
      draft.daysPerWeek,
    ),
    queryFn: () =>
      getRecommendedPrograms({
        experienceLevel: draft.experienceLevel!,
        sport: draft.sport ?? undefined,
        daysPerWeek: draft.daysPerWeek ?? undefined,
      }),
    select: (list) => list.map((p) => localizeProgram(p, lang)),
    enabled: isLast && Boolean(draft.sport && draft.experienceLevel),
  });

  function patch(next: Partial<Draft>) {
    setDraft((d) => ({ ...d, ...next }));
    // The list depends on these answers, so an old pick may no longer be in it.
    if ("sport" in next || "experienceLevel" in next || "daysPerWeek" in next) setProgramId(null);
  }

  function toggle(key: "availableEquipment" | "injuryFlags", value: string) {
    setDraft((d) => ({
      ...d,
      [key]: d[key].includes(value) ? d[key].filter((x) => x !== value) : [...d[key], value],
    }));
  }

  const heightOk = inRange(draft.height, 100, 250);
  const weightOk = inRange(draft.weight, 30, 300);
  const canAdvance: Record<StepId, boolean> = {
    sport: Boolean(draft.sport),
    level: Boolean(draft.experienceLevel),
    body: heightOk && weightOk,
    days: Boolean(draft.daysPerWeek),
    equipment: draft.availableEquipment.length > 0,
    injuries: true,
    date: true,
    program: Boolean(programId),
  };

  function back() {
    setError(null);
    setStepIdx((i) => Math.max(i - 1, 0));
  }

  // Android back returns to the previous step instead of closing the app.
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (submitting) return true;
      if (stepIdx === 0) return false;
      setError(null);
      setStepIdx(stepIdx - 1);
      return true;
    });
    return () => subscription.remove();
  }, [stepIdx, submitting]);

  function skip() {
    patch(step === "body" ? { height: "", weight: "" } : { targetDate: null });
    setStepIdx((i) => i + 1);
  }

  // The caches are refreshed once, after the plan exists: refreshing the profile
  // earlier would open the dashboard while the plan is still being built. Every
  // request can be repeated safely if a later one fails.
  async function finish() {
    if (!programId || !draft.sport || !draft.experienceLevel) return;
    const heightCm = toNumber(draft.height);
    const weightKg = toNumber(draft.weight);
    setSubmitting(true);
    setError(null);
    try {
      await updateUserProfile({
        sport: draft.sport,
        experienceLevel: draft.experienceLevel,
        availableEquipment: draft.availableEquipment,
        injuryFlags: draft.injuryFlags,
        ...(heightCm ? { heightCm } : {}),
        ...(weightKg ? { weightKg } : {}),
        ...(draft.targetDate ? { targetDate: draft.targetDate } : {}),
      });
      await assignProgram(programId);
      await generatePlan();
      // Opens the dashboard. Fetched explicitly, so a failure shows the error below.
      await queryClient.invalidateQueries({ refetchType: "none" });
      await queryClient.fetchQuery({ queryKey: USER_PROFILE_KEY, queryFn: getUserProfile });
    } catch (e) {
      setError(apiErrorMessage(e, actionFailed));
    } finally {
      setSubmitting(false);
    }
  }

  function next() {
    setError(null);
    if (isLast) void finish();
    else setStepIdx((i) => i + 1);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior="padding"
    >
      <ScrollView
        key={step}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.wrap, { paddingTop: insets.top + 20 }]}
      >
        <View style={styles.progress}>
          {STEPS.map((id, i) => (
            <View
              key={id}
              style={[
                styles.progressSeg,
                { backgroundColor: i <= stepIdx ? colors.accent : colors.border },
              ]}
            />
          ))}
        </View>

        <View style={{ marginBottom: 24 }}>
          <FmCaps size={12} em={0.08} color={colors.textMuted}>
            {`${L("Step", "Шаг")} ${stepIdx + 1} / ${STEPS.length}`}
          </FmCaps>
          <FmText
            accessibilityRole="header"
            font="display"
            weight={800}
            style={{ marginTop: 6, fontSize: 28, lineHeight: 32 }}
          >
            {text(TITLES[step])}
          </FmText>
        </View>

        {step === "sport" ? (
          <View style={styles.grid}>
            {SPORTS.map((o) => (
              <Choice
                key={o.value}
                label={text(o.label)}
                active={draft.sport === o.value}
                onPress={() => patch({ sport: o.value })}
                style={styles.gridCard}
              >
                <FmText style={{ fontSize: 30, lineHeight: 38 }}>{o.emoji}</FmText>
                <FmText weight={600} style={{ fontSize: 14 }}>
                  {text(o.label)}
                </FmText>
              </Choice>
            ))}
          </View>
        ) : null}

        {step === "level" ? (
          <View style={{ gap: 12 }}>
            {LEVELS.map((o) => (
              <Choice
                key={o.value}
                label={`${text(o.label)}, ${text(o.hint)}`}
                active={draft.experienceLevel === o.value}
                onPress={() => patch({ experienceLevel: o.value })}
                style={styles.rowCard}
              >
                <FmText weight={600} style={{ fontSize: 16 }}>
                  {text(o.label)}
                </FmText>
                <FmText style={{ fontSize: 13, color: colors.textSub }}>{text(o.hint)}</FmText>
              </Choice>
            ))}
          </View>
        ) : null}

        {step === "body" ? (
          <View style={{ gap: 16 }}>
            <Hint>
              {L(
                "Used to suggest your starting weights. You can skip — you'll just set weights yourself.",
                "Нужны, чтобы подобрать стартовые веса. Можно пропустить — тогда вес подберёшь сам.",
              )}
            </Hint>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <FmField
                label={L("Height, cm", "Рост, см")}
                wrapStyle={{ flex: 1 }}
                style={styles.bigInput}
                keyboardType="number-pad"
                maxLength={3}
                placeholder="178"
                value={draft.height}
                onChangeText={(v) => patch({ height: cleanInteger(v) })}
              />
              <FmField
                label={L("Weight, kg", "Вес, кг")}
                wrapStyle={{ flex: 1 }}
                style={styles.bigInput}
                keyboardType="decimal-pad"
                maxLength={5}
                placeholder="75"
                value={draft.weight}
                onChangeText={(v) => patch({ weight: cleanDecimal(v) })}
              />
            </View>
            {!heightOk || !weightOk ? (
              <FmText style={{ fontSize: 13, color: colors.danger }}>
                {!heightOk
                  ? L("Height must be 100–250 cm", "Рост должен быть 100–250 см")
                  : L("Weight must be 30–300 kg", "Вес должен быть 30–300 кг")}
              </FmText>
            ) : null}
          </View>
        ) : null}

        {step === "days" ? (
          <View style={styles.grid}>
            {DAYS_PER_WEEK.map((d) => (
              <Choice
                key={d}
                label={`${d} ${L("days", "дней")}`}
                active={draft.daysPerWeek === d}
                onPress={() => patch({ daysPerWeek: d })}
                style={styles.gridCard}
              >
                <FmText font="display" weight={900} style={{ fontSize: 34, lineHeight: 38 }}>
                  {d}
                </FmText>
                <FmText weight={600} style={{ fontSize: 14 }}>
                  {L("days", "дней")}
                </FmText>
              </Choice>
            ))}
          </View>
        ) : null}

        {step === "equipment" || step === "injuries" ? (
          <View style={styles.chips}>
            {(step === "equipment" ? EQUIPMENT : INJURIES).map((o) => {
              const key = step === "equipment" ? "availableEquipment" : "injuryFlags";
              return (
                <FmPill
                  key={o.value}
                  variant="chip"
                  label={text(o.label)}
                  active={draft[key].includes(o.value)}
                  onPress={() => toggle(key, o.value)}
                />
              );
            })}
          </View>
        ) : null}
        {step === "injuries" ? (
          <FmText style={{ marginTop: 18, fontSize: 12, lineHeight: 18, color: colors.textSub }}>
            {L(
              "The app adapts your training but is not a substitute for medical advice. Consult a professional about any injury.",
              "Приложение адаптирует нагрузку, но не заменяет врача. При травме проконсультируйтесь со специалистом.",
            )}
          </FmText>
        ) : null}

        {step === "date" ? (
          <View style={{ gap: 16 }}>
            <Hint>
              {L(
                "When do you need to peak? Your program will build toward this date. You can skip.",
                "Когда тебе нужно быть готовым? Программа выстроится к этой дате. Можно пропустить.",
              )}
            </Hint>
            <FmDateField
              label={text(TITLES.date)}
              value={draft.targetDate}
              min={format(new Date(), "yyyy-MM-dd")}
              onChange={(targetDate) => patch({ targetDate })}
            />
          </View>
        ) : null}

        {step === "program" ? (
          recommendations.isLoading ? (
            <LoadingState />
          ) : recommendations.isError ? (
            <ErrorState {...loadFailed} onRetry={() => void recommendations.refetch()} />
          ) : (
            <View style={{ gap: 12 }}>
              {(recommendations.data ?? []).map((p, i) => (
                <ProgramChoice
                  key={p.id}
                  program={p}
                  index={i}
                  days={draft.daysPerWeek}
                  active={programId === p.id}
                  onPress={() => setProgramId(p.id)}
                />
              ))}
              {recommendations.data?.length === 0 ? (
                <Hint>{L("No matching programs", "Нет подходящих программ")}</Hint>
              ) : null}
            </View>
          )
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { borderTopColor: colors.borderLight, paddingBottom: insets.bottom + 14 },
        ]}
      >
        {error ? <FmNotice>{error}</FmNotice> : null}
        <View style={{ flexDirection: "row", gap: 12 }}>
          {stepIdx > 0 ? (
            <FmBtn variant="ghost" size="lg" disabled={submitting} onPress={back}>
              {L("Back", "Назад")}
            </FmBtn>
          ) : null}
          <FmBtn
            size="lg"
            style={{ flex: 1 }}
            disabled={!canAdvance[step]}
            loading={submitting}
            accessibilityLabel={
              submitting ? L("Building your plan…", "Создаём программу…") : undefined
            }
            onPress={next}
          >
            {isLast ? L("Create program", "Создать программу") : L("Next", "Далее")}
          </FmBtn>
        </View>
        {step === "body" || step === "date" ? (
          <TextButton label={L("Skip", "Пропустить")} onPress={skip} />
        ) : null}
        {stepIdx === 0 ? (
          <TextButton label={L("Log out", "Выйти")} onPress={() => void logout()} />
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

function Hint({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <FmText style={{ fontSize: 14, lineHeight: 21, color: colors.textSub }}>{children}</FmText>
  );
}

function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={10}
      style={{ alignSelf: "center" }}
    >
      <FmText style={{ fontSize: 14, color: colors.textSub, textDecorationLine: "underline" }}>
        {label}
      </FmText>
    </Pressable>
  );
}

function Choice({
  label,
  active,
  onPress,
  style,
  children,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  style: object;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        style,
        {
          borderWidth: 1,
          borderColor: active ? colors.accent : colors.border,
          backgroundColor: active ? colors.accentDim : colors.bgCard,
        },
      ]}
    >
      {children}
    </Pressable>
  );
}

function ProgramChoice({
  program,
  index,
  days,
  active,
  onPress,
}: {
  program: RecommendedProgram;
  index: number;
  days: number | null;
  active: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const { L } = useCopy();
  const reasons = program._reasons ?? [];
  const reasonLabel: Record<string, string> = {
    LEVEL_MATCH: L("Your level", "Твой уровень"),
    LEVEL_OK: L("Suits your level", "Подходит по уровню"),
    DAYS_EXACT: days ? L(`${days} days/wk`, `${days} дней/нед`) : L("Days match", "По дням"),
    DAYS_RANGE: L("Days fit", "Подходит по дням"),
    SPORT_FIT: L("For your sport", "Для твоего спорта"),
  };
  // Only level-appropriate programs get a badge (web OnboardingWizard.tsx:318-329).
  const levelOk = reasons.includes("LEVEL_MATCH") || reasons.includes("LEVEL_OK");
  const best = index === 0;
  return (
    <Choice label={program.name} active={active} onPress={onPress} style={styles.programCard}>
      {index < 3 && levelOk ? (
        <View
          style={[styles.badge, { backgroundColor: best ? colors.accent : colors.border }]}
        >
          <FmCaps
            size={10}
            weight={800}
            em={0.06}
            color={best ? fmConstants.onAccent : colors.textSub}
          >
            {best ? L("Best match", "Лучший матч") : L("Recommended", "Рекомендуем")}
          </FmCaps>
        </View>
      ) : null}
      <FmText font="display" weight={800} style={{ fontSize: 18 }}>
        {program.name}
      </FmText>
      {program.author ? (
        <FmText style={{ fontSize: 12, color: colors.textSub }}>{program.author}</FmText>
      ) : null}
      <FmText style={{ fontSize: 13, lineHeight: 19, color: colors.textSub }}>
        {program.description}
      </FmText>
      <View style={styles.reasons}>
        {reasons.map((r) => (
          <View
            key={r}
            style={[
              styles.reason,
              { borderColor: colors.border, backgroundColor: colors.accentDim },
            ]}
          >
            <FmText weight={600} style={{ fontSize: 11, color: colors.textSub }}>
              {reasonLabel[r] ?? r}
            </FmText>
          </View>
        ))}
      </View>
    </Choice>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, paddingHorizontal: 18, paddingBottom: 24 },
  progress: { flexDirection: "row", gap: 5, marginBottom: 26 },
  progressSeg: { flex: 1, height: 4, borderRadius: 2 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  gridCard: {
    flexBasis: "45%",
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 24,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 14,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  bigInput: { paddingVertical: 16, paddingHorizontal: 18, borderRadius: 14, fontSize: 16 },
  programCard: { gap: 6, paddingVertical: 18, paddingHorizontal: 20, borderRadius: 14 },
  badge: {
    alignSelf: "flex-start",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  reasons: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  reason: { paddingVertical: 2, paddingHorizontal: 8, borderRadius: 999, borderWidth: 1 },
  footer: { paddingHorizontal: 18, paddingTop: 14, gap: 12, borderTopWidth: 1 },
});
