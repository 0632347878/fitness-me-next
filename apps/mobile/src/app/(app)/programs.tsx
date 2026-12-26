import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { FmBtn, FmCaps, FmCard, FmField, FmNotice, FmPill, FmText } from "../../components/fm";
import { ScreenLayout } from "../../components/shell/ScreenLayout";
import { ErrorState, LoadingState } from "../../components/shell/states";
import { apiErrorMessage } from "../../features/auth/authError";
import { LEVELS } from "../../features/onboarding/onboarding.constants";
import { ProgramCard } from "../../features/programs/components/ProgramCard";
import {
  useAssignProgram,
  useMyProgram,
  usePrograms,
  useRecommendedPrograms,
  useUserProfile,
} from "../../features/programs/hooks/usePrograms";
import type { ExperienceLevel } from "../../features/programs/programs.api";
import { useCopy } from "../../lib/copy";
import { useTheme } from "../../theme";

const DAYS = [3, 4, 5, 6];

// Port of apps/web/src/features/programs/components/ProgramsPage.tsx. The filters start
// from the saved profile (web always starts at Intermediate).
export default function ProgramsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { L, lang, loadFailed, actionFailed } = useCopy();
  const { data: profile } = useUserProfile();

  const [tab, setTab] = useState<"recommended" | "all">("recommended");
  const [pickedLevel, setLevel] = useState<ExperienceLevel | null>(null);
  const [allLevel, setAllLevel] = useState<ExperienceLevel | null>(null);
  const [days, setDays] = useState(4);
  const [sport, setSport] = useState("");
  const [saved, setSaved] = useState(false);
  const level = pickedLevel ?? profile?.experienceLevel ?? "INTERMEDIATE";
  // Applied when the field is left, so typing does not send a request per letter.
  const [appliedSport, setAppliedSport] = useState("");

  const all = usePrograms();
  const recommended = useRecommendedPrograms(
    tab === "recommended"
      ? { experienceLevel: level, daysPerWeek: days, sport: appliedSport || undefined }
      : null,
  );
  const { data: myProgram } = useMyProgram();
  const assign = useAssignProgram();

  const order = LEVELS.map((l) => l.value);
  const list = tab === "all" ? all : recommended;
  const programs =
    tab === "all"
      ? (all.data ?? [])
          .filter((p) => !allLevel || p.minLevel === allLevel)
          .sort((a, b) => order.indexOf(a.minLevel) - order.indexOf(b.minLevel))
      : (recommended.data ?? []);

  return (
    <ScreenLayout
      title={L("Programs", "Программы")}
      onRefresh={async () => {
        await list.refetch();
      }}
      overlay={
        saved ? (
          <FmCard
            accessibilityLiveRegion="polite"
            style={[styles.toast, { borderColor: colors.accent }]}
          >
            <FmText weight={600} style={{ flex: 1, fontSize: 13 }}>
              {L("✓ Program saved. Your plan has been updated.", "✓ Программа сохранена, план обновлён.")}
            </FmText>
            <FmBtn
              size="sm"
              onPress={() => {
                setSaved(false);
                router.navigate("/dashboard");
              }}
            >
              {L("Go to plan →", "К плану →")}
            </FmBtn>
          </FmCard>
        ) : null
      }
    >
      <View>
        <FmCaps accessibilityRole="header" size={30} weight={900}>
          {L("Training Programs", "Программы тренировок")}
        </FmCaps>
        <FmText style={{ marginTop: 6, fontSize: 13, color: colors.textSub }}>
          {myProgram
            ? L(`Current: ${myProgram.shortName}`, `Текущая: ${myProgram.shortName}`)
            : L("Choose a program to start training", "Выбери программу, чтобы начать")}
        </FmText>
      </View>

      <View style={styles.wrap}>
        <FmPill
          variant="solid"
          label={L("For me", "Для меня")}
          active={tab === "recommended"}
          onPress={() => setTab("recommended")}
        />
        <FmPill
          variant="solid"
          label={L("All programs", "Все программы")}
          active={tab === "all"}
          onPress={() => setTab("all")}
        />
      </View>

      {tab === "all" ? (
        <View style={styles.wrap}>
          <FmPill
            label={L("All levels", "Все уровни")}
            active={!allLevel}
            onPress={() => setAllLevel(null)}
          />
          {LEVELS.map((l) => (
            <FmPill
              key={l.value}
              label={l.label[lang]}
              active={allLevel === l.value}
              onPress={() => setAllLevel(l.value)}
            />
          ))}
        </View>
      ) : (
        <FmCard style={{ padding: 16, gap: 14 }}>
          <FilterRow label={L("Your level", "Твой уровень")}>
            {LEVELS.map((l) => (
              <FmPill
                key={l.value}
                variant="solid"
                label={l.label[lang]}
                active={level === l.value}
                onPress={() => setLevel(l.value)}
              />
            ))}
          </FilterRow>
          <FilterRow label={L("Days per week", "Дней в неделю")}>
            {DAYS.map((d) => (
              <FmPill
                key={d}
                variant="solid"
                label={`${d}×`}
                active={days === d}
                onPress={() => setDays(d)}
              />
            ))}
          </FilterRow>
          <FmField
            label={L("Sport (optional)", "Спорт (необязательно)")}
            value={sport}
            onChangeText={setSport}
            onBlur={() => setAppliedSport(sport.trim())}
            onSubmitEditing={() => setAppliedSport(sport.trim())}
            returnKeyType="search"
            autoCapitalize="none"
            placeholder="ski, snowboard, kite…"
          />
        </FmCard>
      )}

      {assign.error ? <FmNotice>{apiErrorMessage(assign.error, actionFailed)}</FmNotice> : null}

      {list.isLoading ? (
        <LoadingState />
      ) : !list.data ? (
        <ErrorState {...loadFailed} onRetry={() => void list.refetch()} />
      ) : (
        <View style={{ gap: 16, paddingBottom: saved ? 80 : 0 }}>
          {programs.map((p) => (
            <ProgramCard
              key={p.id}
              program={p}
              isCurrent={myProgram?.id === p.id}
              isSaving={assign.isPending && assign.variables === p.id}
              disabled={assign.isPending}
              onChoose={() => assign.mutate(p.id, { onSuccess: () => setSaved(true) })}
            />
          ))}
          {programs.length === 0 ? (
            <FmText style={{ paddingVertical: 40, textAlign: "center", color: colors.textSub }}>
              {L("No programs found", "Программы не найдены")}
            </FmText>
          ) : null}
        </View>
      )}
    </ScreenLayout>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <FmCaps size={11} em={0.1} color={colors.textMuted}>
        {label}
      </FmCaps>
      <View style={styles.wrap}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  toast: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 16,
  },
});
