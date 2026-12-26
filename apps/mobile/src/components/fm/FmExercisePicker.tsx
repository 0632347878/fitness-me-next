import { useState } from "react";
import { Pressable, ScrollView, SectionList, StyleSheet, TextInput, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { useCopy } from "../../lib/copy";
import { hasCyrillic, smartMatch } from "../../lib/transliterate";
import { useTheme } from "../../theme";
import { CAT_COLOR, CAT_LABEL } from "./constants";
import { FmBadge } from "./FmBadge";
import { FmCaps } from "./FmCaps";
import { FmPill } from "./FmPill";
import { FmSheet } from "./FmSheet";
import { FmText, fmFont } from "./FmText";
import { Icon } from "./Icon";

export type PickerExercise = {
  id: string;
  name: string;
  category: string;
  muscleGroups?: string[];
};

// apps/web/src/components/fm/index.tsx:46-60
const MG_BUCKET: Record<string, string> = {
  chest: "Push",
  shoulders: "Push",
  triceps: "Push",
  back: "Pull",
  biceps: "Pull",
  lats: "Pull",
  quads: "Legs",
  hamstrings: "Legs",
  glutes: "Legs",
  calves: "Legs",
  core: "Core",
  abs: "Core",
  obliques: "Core",
};
const BUCKET_ORDER = ["Push", "Pull", "Legs", "Core", "Other"];
const ALL_CATS = ["STRENGTH", "CARDIO", "MOBILITY", "FLEXIBILITY"] as const;

function bucketOf(muscleGroups: string[] = []): string {
  for (const group of muscleGroups) {
    const bucket = MG_BUCKET[group.toLowerCase()];
    if (bucket) return bucket;
  }
  return "Other";
}

function BucketIcon({ bucket, color }: { bucket: string; color: string }) {
  const paths: Record<string, string> = {
    Push: "M12 2C8 2 5 6 5 10c0 3 2 5 4 6v4h6v-4c2-1 4-3 4-6 0-4-3-8-7-8z",
    Pull: "M4 6h16M4 12h10M4 18h7",
    Legs: "M10 3v10l-2 8M14 3v10l2 8",
    Core: "M12 2v4M12 18v4M2 12h4M18 12h4",
  };
  return (
    <Svg
      width={11}
      height={11}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    >
      {paths[bucket] ? <Path d={paths[bucket]} /> : null}
      {bucket === "Core" ? <Circle cx="12" cy="12" r="4" /> : null}
      {bucket === "Other" ? <Circle cx="12" cy="12" r="9" /> : null}
    </Svg>
  );
}

function MuscleChip({ bucket }: { bucket: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.chip, { backgroundColor: colors.bgInput, borderColor: colors.border }]}>
      <BucketIcon bucket={bucket} color={colors.textSub} />
      <FmText font="display" weight={600} style={{ fontSize: 10, color: colors.textSub }}>
        {bucket}
      </FmText>
    </View>
  );
}

// Port of the web picker (components/fm/index.tsx:273-430). The web dropdown is a
// bottom sheet here, so the list keeps its height above the keyboard.
export function FmExercisePicker({
  value,
  onChange,
  exercises,
  recentIds = [],
}: {
  value: string;
  onChange: (id: string) => void;
  exercises: PickerExercise[];
  recentIds?: string[];
}) {
  const { colors } = useTheme();
  const { L } = useCopy();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const selected = exercises.find((e) => e.id === value);
  const isCyr = hasCyrillic(search);

  const base = category ? exercises.filter((e) => e.category === category) : exercises;
  // Names are already in the app language, so also match the text as typed.
  const query = search.trim().toLowerCase();
  const found = query
    ? base.filter((e) => e.name.toLowerCase().includes(query) || smartMatch(search, e.name))
    : base;

  const sections: { key: string; bucket?: string; title?: string; data: PickerExercise[] }[] = [];
  if (query) {
    if (found.length) sections.push({ key: "found", data: found });
  } else {
    const recent = found.filter((e) => recentIds.includes(e.id));
    if (recent.length) {
      sections.push({ key: "recent", title: L("Recent", "Недавние"), data: recent });
    }
    for (const bucket of BUCKET_ORDER) {
      const data = found.filter(
        (e) => !recentIds.includes(e.id) && bucketOf(e.muscleGroups) === bucket,
      );
      if (data.length) sections.push({ key: bucket, bucket, data });
    }
  }

  function close() {
    setOpen(false);
    setSearch("");
    setCategory(null);
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={L("Select exercise", "Выбрать упражнение")}
        accessibilityValue={{ text: selected?.name }}
        onPress={() => setOpen(true)}
        style={[
          styles.trigger,
          { backgroundColor: colors.bgInput, borderColor: open ? colors.accent : colors.border },
        ]}
      >
        <FmText
          numberOfLines={1}
          style={{ flex: 1, fontSize: 14, color: selected ? colors.textPrimary : colors.textMuted }}
        >
          {selected ? selected.name : L("Select exercise…", "Выбери упражнение…")}
        </FmText>
        <Icon.ChevDown s={14} c={colors.textSub} />
      </Pressable>

      <FmSheet visible={open} onClose={close} closeLabel={L("Close", "Закрыть")}>
        <View style={{ justifyContent: "center" }}>
          <TextInput
            autoFocus
            autoCorrect={false}
            accessibilityLabel={L("Search exercises", "Поиск упражнений")}
            value={search}
            onChangeText={setSearch}
            placeholder={L("Search… (ru/en)", "Поиск… (ru/en)")}
            placeholderTextColor={colors.textMuted}
            style={[
              styles.search,
              {
                color: colors.textPrimary,
                backgroundColor: colors.bgInput,
                borderColor: isCyr ? colors.accent : colors.border,
              },
            ]}
          />
          {isCyr ? (
            <FmText weight={600} style={[styles.ru, { color: colors.accent }]}>
              RU
            </FmText>
          ) : null}
        </View>
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, flexShrink: 0 }}
          contentContainerStyle={{ gap: 6, paddingVertical: 10 }}
        >
          <FmPill label={L("All", "Все")} active={!category} onPress={() => setCategory(null)} />
          {ALL_CATS.map((cat) => (
            <FmPill
              key={cat}
              label={CAT_LABEL[cat]}
              active={category === cat}
              activeColor={CAT_COLOR[cat]}
              onPress={() => setCategory(category === cat ? null : cat)}
            />
          ))}
        </ScrollView>
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          stickySectionHeadersEnabled={false}
          style={{ flexShrink: 1 }}
          renderSectionHeader={({ section }) =>
            section.bucket || section.title ? (
              <View style={styles.sectionHead}>
                {section.bucket ? (
                  <MuscleChip bucket={section.bucket} />
                ) : (
                  <FmCaps size={10} em={0.1} color={colors.textMuted}>
                    {section.title}
                  </FmCaps>
                )}
              </View>
            ) : null
          }
          renderItem={({ item }) => {
            const active = item.id === value;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.name}
                accessibilityState={{ selected: active }}
                onPress={() => {
                  onChange(item.id);
                  close();
                }}
                style={[
                  styles.row,
                  { borderBottomColor: colors.borderLight },
                  active && { backgroundColor: colors.accentDim },
                ]}
              >
                <FmText
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: active ? colors.accent : colors.textPrimary,
                  }}
                >
                  {item.name}
                </FmText>
                <FmBadge cat={item.category} />
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <FmText style={{ padding: 14, fontSize: 13, color: colors.textMuted }}>
              {L("No results", "Ничего не найдено")}
            </FmText>
          }
        />
      </FmSheet>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  search: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 36,
    fontFamily: fmFont("body", 400),
    fontSize: 14,
  },
  ru: { position: "absolute", right: 12, fontSize: 11 },
  sectionHead: { flexDirection: "row", paddingTop: 10, paddingBottom: 6 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 100,
    borderWidth: 1,
  },
  row: {
    minHeight: 46,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderRadius: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});
