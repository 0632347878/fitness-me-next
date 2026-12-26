import { StyleSheet, View } from "react-native";

import { FmBtn, FmCaps, FmCard, FmText } from "../../../components/fm";
import { useCopy } from "../../../lib/copy";
import { fmConstants, useTheme, withAlpha } from "../../../theme";
import { LEVELS } from "../../onboarding/onboarding.constants";
import type { ProgramStructure, ProgramTemplate } from "../programs.api";

const STRUCTURE_LABEL: Record<ProgramStructure, string> = {
  FULL_BODY: "Full Body",
  UPPER_LOWER: "Upper / Lower",
  PUSH_PULL_LEGS: "Push Pull Legs",
  PUSH_PULL: "Push Pull",
  BRO_SPLIT: "Bro Split",
  CUSTOM: "Custom",
};

// Port of apps/web/src/features/programs/components/ProgramCard.tsx. Web has its own
// oklch colours here; the closest palette colours are used. The locked (paywall)
// state is not ported: web never sets it.
export function ProgramCard({
  program: p,
  isCurrent,
  isSaving,
  disabled,
  onChoose,
}: {
  program: ProgramTemplate & { _score?: number };
  isCurrent: boolean;
  isSaving: boolean;
  disabled: boolean;
  onChoose: () => void;
}) {
  const { colors } = useTheme();
  const { L, lang } = useCopy();
  const levelColor = {
    BEGINNER: colors.flexibility,
    INTERMEDIATE: colors.mobility,
    ADVANCED: colors.cardio,
  }[p.minLevel];
  const science = {
    STRONG: { label: L("Strong evidence", "Сильная доказательная база"), color: colors.flexibility },
    MODERATE: { label: L("Moderate evidence", "Средняя доказательная база"), color: colors.accentRaw },
    ANECDOTAL: { label: L("Anecdotal", "Опыт практиков"), color: colors.cardio },
  }[p.scienceBacking];

  return (
    <FmCard
      style={[
        styles.card,
        isCurrent && {
          borderColor: colors.accent,
          boxShadow: `0 0 0 3px ${colors.accentDim}`,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <View style={styles.wrap}>
            <FmCaps size={20}>{p.shortName}</FmCaps>
            {isCurrent ? (
              <Pill
                label={L("Current", "Текущая")}
                color={fmConstants.onAccent}
                background={colors.accent}
              />
            ) : p._score ? (
              <Pill
                label={`${L("Match", "Совпадение")} ${p._score}`}
                color={colors.accent}
                background={colors.accentDim}
              />
            ) : null}
          </View>
          <FmText style={{ marginTop: 4, fontSize: 13, color: colors.textSub }}>
            {p.author ? L(`by ${p.author}`, `автор: ${p.author}`) : STRUCTURE_LABEL[p.structure]}
          </FmText>
        </View>
        <Pill
          label={LEVELS.find((l) => l.value === p.minLevel)?.label[lang] ?? p.minLevel}
          color={levelColor}
          background={withAlpha(levelColor, 0.13)}
        />
      </View>

      <FmText style={{ fontSize: 13, lineHeight: 20, color: colors.textSub }}>
        {p.description}
      </FmText>

      <View style={styles.wrap}>
        <Pill
          label={`${p.daysPerWeek.join(" / ")} ${L("d/week", "дн/нед")}`}
          color={colors.textSub}
          background={colors.bgInput}
        />
        <Pill
          label={STRUCTURE_LABEL[p.structure]}
          color={colors.textSub}
          background={colors.bgInput}
        />
        <Pill
          label={science.label}
          color={science.color}
          background={withAlpha(science.color, 0.1)}
        />
      </View>

      <View style={{ flexDirection: "row", gap: 16 }}>
        <Points title={L("Pros", "Плюсы")} color={colors.flexibility} items={p.pros} />
        <Points title={L("Cons", "Минусы")} color={colors.cardio} items={p.cons} />
      </View>

      {p.bestFor.length ? (
        <View style={{ gap: 6 }}>
          <FmCaps size={11} em={0.07} color={colors.accent}>
            {L("Best for", "Подходит для")}
          </FmCaps>
          <View style={styles.wrap}>
            {p.bestFor.map((b) => (
              <Pill key={b} label={b} color={colors.textSub} background={colors.bgInput} />
            ))}
          </View>
        </View>
      ) : null}

      <FmBtn
        variant={isCurrent ? "muted" : "primary"}
        disabled={isCurrent || disabled}
        loading={isSaving}
        accessibilityLabel={
          isCurrent
            ? undefined
            : L(`Choose program ${p.shortName}`, `Выбрать программу ${p.shortName}`)
        }
        onPress={onChoose}
      >
        {isCurrent
          ? L("✓ Your current program", "✓ Твоя программа")
          : L("Choose this program", "Выбрать программу")}
      </FmBtn>
    </FmCard>
  );
}

function Pill({ label, color, background }: { label: string; color: string; background: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: background }]}>
      <FmText weight={600} style={{ fontSize: 11, color }}>
        {label}
      </FmText>
    </View>
  );
}

function Points({ title, color, items }: { title: string; color: string; items: string[] }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <FmCaps size={11} em={0.07} color={color}>
        {title}
      </FmCaps>
      {items.slice(0, 4).map((item) => (
        <FmText key={item} style={{ fontSize: 12, lineHeight: 17, color: colors.textSub }}>
          {`• ${item}`}
        </FmText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 2, borderRadius: 16, padding: 20, gap: 14 },
  header: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  wrap: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 },
  pill: { paddingVertical: 3, paddingHorizontal: 10, borderRadius: 20 },
});
