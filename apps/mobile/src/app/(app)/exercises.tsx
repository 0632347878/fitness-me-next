import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@fitness-me/shared/query-keys";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";

import {
  CAT_COLOR,
  CAT_LABEL,
  FmBadge,
  FmBtn,
  FmCaps,
  FmCard,
  FmPill,
  FmSheet,
  FmText,
  fmFont,
  Icon,
} from "../../components/fm";
import { ScreenLayout } from "../../components/shell/ScreenLayout";
import { ErrorState, LoadingState } from "../../components/shell/states";
import { ExerciseDetail } from "../../features/exercises/components/ExerciseDetail";
import { ExerciseMedia } from "../../features/exercises/components/ExerciseMedia";
import { getExercises, type Exercise } from "../../features/exercises/exercises.api";
import { useExerciseFilterOptions } from "../../features/exercises/exercises.hooks";
import { exerciseName, useCopy } from "../../lib/copy";
import { useT } from "../../lib/lang-context";
import { transliterate } from "../../lib/transliterate";
import { useTheme } from "../../theme";

const CATEGORIES = ["STRENGTH", "CARDIO", "FLEXIBILITY", "MOBILITY"] as const;
type FilterKey = "category" | "difficulty" | "equipment" | "muscleGroup";
const NO_FILTERS: Record<FilterKey, string> = {
  category: "",
  difficulty: "",
  equipment: "",
  muscleGroup: "",
};

const humanize = (value: string, labels: Record<string, string> = {}) => {
  const text = value.toLowerCase();
  return labels[text] ?? text.replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
};

// Port of apps/web/src/app/(app)/exercises/page.tsx.
export default function ExercisesScreen() {
  const router = useRouter();
  const { exerciseId } = useLocalSearchParams<{ exerciseId?: string }>();
  const t = useT();
  const { colors } = useTheme();
  const { L, lang, loadFailed } = useCopy();

  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);

  // One request per pause in typing, not per letter.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const params = {
    search: query ? (lang === "ru" ? transliterate(query) : query) : undefined,
    category: filters.category || undefined,
    equipment: filters.equipment || undefined,
    difficulty: filters.difficulty || undefined,
    muscleGroup: filters.muscleGroup || undefined,
    page,
    limit: 20,
    lang,
  };
  const list = useQuery({
    queryKey: queryKeys.exercises.list(params),
    queryFn: () => getExercises(params),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });
  const { data: options } = useExerciseFilterOptions();
  const data = list.data;

  const setFilter = (key: FilterKey) => (value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  return (
    <ScreenLayout
      scrollKey={page}
      title={t.exercises.title}
      gap={14}
      onRefresh={async () => {
        await list.refetch();
      }}
    >
      <View style={{ justifyContent: "center" }}>
        <TextInput
          accessibilityLabel={t.exercises.searchPlaceholder}
          autoCorrect={false}
          returnKeyType="search"
          value={search}
          onChangeText={setSearch}
          placeholder={t.exercises.searchPlaceholder}
          placeholderTextColor={colors.textMuted}
          style={[
            styles.search,
            {
              color: colors.textPrimary,
              backgroundColor: colors.bgInput,
              borderColor: search ? colors.accent : colors.border,
            },
          ]}
        />
        <View pointerEvents="none" style={styles.searchIcon}>
          <Icon.Search s={16} c={colors.textMuted} />
        </View>
        {search ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={L("Clear search", "Очистить поиск")}
            hitSlop={12}
            onPress={() => setSearch("")}
            style={styles.clear}
          >
            <FmText style={{ fontSize: 15, color: colors.textSub }}>✕</FmText>
          </Pressable>
        ) : null}
      </View>

      <PillGroup
        label={t.exercises.category}
        allLabel={t.exercises.all}
        value={filters.category}
        options={CATEGORIES.map((value) => ({
          value,
          label: CAT_LABEL[value],
          color: CAT_COLOR[value],
        }))}
        onChange={setFilter("category")}
      />
      {options?.difficulties.length ? (
        <PillGroup
          label={t.exercises.difficulty}
          allLabel={t.exercises.all}
          value={filters.difficulty}
          options={options.difficulties.map((value) => ({
            value,
            label: humanize(value, t.exercises.difficultyLabels),
          }))}
          onChange={setFilter("difficulty")}
        />
      ) : null}
      <View style={{ flexDirection: "row", gap: 10 }}>
        {options?.equipment.length ? (
          <Select
            label={t.exercises.equipment}
            allLabel={t.exercises.allEquipment}
            value={filters.equipment}
            options={options.equipment.map((value) => ({ value, label: humanize(value) }))}
            onChange={setFilter("equipment")}
          />
        ) : null}
        {options?.muscleGroups.length ? (
          <Select
            label={t.exercises.muscleGroups}
            allLabel={t.exercises.allMuscleGroups}
            value={filters.muscleGroup}
            options={options.muscleGroups.map((value) => ({
              value,
              label: humanize(value, t.exercises.muscleGroupLabels),
            }))}
            onChange={setFilter("muscleGroup")}
          />
        ) : null}
      </View>

      {data ? (
        <FmCaps size={12} em={0.08} color={colors.textSub}>
          {t.exercises.count(data.total)}
        </FmCaps>
      ) : null}

      {list.isLoading ? (
        <LoadingState />
      ) : !data ? (
        <ErrorState {...loadFailed} onRetry={() => void list.refetch()} />
      ) : data.items.length === 0 ? (
        <View style={styles.empty}>
          <Icon.Search s={32} c={colors.textMuted} />
          <FmCaps size={18} weight={800} color={colors.textSub}>
            {t.exercises.noResults}
          </FmCaps>
          <FmText style={{ fontSize: 13, color: colors.textSub }}>
            {t.exercises.noResultsBody}
          </FmText>
        </View>
      ) : (
        <View style={{ gap: 10, opacity: list.isPlaceholderData ? 0.5 : 1 }}>
          {data.items.map((ex) => (
            <ExerciseCard
              key={ex.id}
              ex={ex}
              onPress={() => router.setParams({ exerciseId: ex.id })}
            />
          ))}
        </View>
      )}

      {data && data.pages > 1 ? (
        <View style={styles.pagination}>
          <FmBtn
            size="sm"
            variant="ghost"
            disabled={page <= 1}
            onPress={() => setPage((p) => p - 1)}
          >
            {t.exercises.previous}
          </FmBtn>
          <FmText style={{ fontSize: 12, color: colors.textSub }}>
            {t.exercises.page(page, data.pages)}
          </FmText>
          <FmBtn
            size="sm"
            variant="ghost"
            disabled={page >= data.pages}
            onPress={() => setPage((p) => p + 1)}
          >
            {t.exercises.next}
          </FmBtn>
        </View>
      ) : null}

      {exerciseId ? (
        <ExerciseDetail
          id={exerciseId}
          initial={data?.items.find((ex) => ex.id === exerciseId)}
          onClose={() => router.setParams({ exerciseId: undefined })}
        />
      ) : null}
    </ScreenLayout>
  );
}

type Option = { value: string; label: string; color?: string };
type FilterProps = {
  label: string;
  allLabel: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
};

function PillGroup({ label, allLabel, value, options, onChange }: FilterProps) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 7 }}>
      <FmCaps size={11} em={0.1} color={colors.textMuted}>
        {label}
      </FmCaps>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 6 }}
      >
        <FmPill label={allLabel} active={!value} onPress={() => onChange("")} />
        {options.map((o) => (
          <FmPill
            key={o.value}
            label={o.label}
            active={value === o.value}
            activeColor={o.color}
            onPress={() => onChange(value === o.value ? "" : o.value)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function Select({ label, allLabel, value, options, onChange }: FilterProps) {
  const { colors } = useTheme();
  const { L } = useCopy();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value)?.label ?? allLabel;
  return (
    <View style={{ flex: 1, gap: 7 }}>
      <FmCaps size={11} em={0.1} color={colors.textMuted}>
        {label}
      </FmCaps>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: current }}
        onPress={() => setOpen(true)}
        style={[
          styles.select,
          { backgroundColor: colors.bgInput, borderColor: value ? colors.accent : colors.border },
        ]}
      >
        <FmText
          numberOfLines={1}
          style={{ flex: 1, fontSize: 13, color: value ? colors.textPrimary : colors.textSub }}
        >
          {current}
        </FmText>
        <Icon.ChevDown s={14} c={colors.textMuted} />
      </Pressable>
      <FmSheet visible={open} onClose={() => setOpen(false)} closeLabel={L("Close", "Закрыть")}>
        <FmCaps size={18} weight={800} style={{ marginBottom: 6 }}>
          {label}
        </FmCaps>
        <ScrollView style={{ flexShrink: 1 }}>
          {[{ value: "", label: allLabel }, ...options].map((o) => (
            <Pressable
              key={o.value}
              accessibilityRole="button"
              accessibilityState={{ selected: o.value === value }}
              onPress={() => {
                onChange(o.value);
                setOpen(false);
              }}
              style={[styles.option, { borderBottomColor: colors.borderLight }]}
            >
              <FmText
                style={{
                  fontSize: 15,
                  color: o.value === value ? colors.accent : colors.textPrimary,
                }}
              >
                {o.label}
              </FmText>
              {o.value === value ? <Icon.Check s={15} c={colors.accent} /> : null}
            </Pressable>
          ))}
        </ScrollView>
      </FmSheet>
    </View>
  );
}

// Port of apps/web/src/components/ui/ExerciseCard.tsx.
function ExerciseCard({ ex, onPress }: { ex: Exercise; onPress: () => void }) {
  const { colors } = useTheme();
  const { lang } = useCopy();
  const name = exerciseName(ex, lang);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onPress}>
      <FmCard style={styles.card}>
        <ExerciseMedia gifUrl={ex.gifUrl} name={ex.name} label={name} style={styles.thumb} />
        <View style={{ flex: 1, gap: 6 }}>
          <FmText weight={600} style={{ fontSize: 14, lineHeight: 19 }}>
            {name}
          </FmText>
          <FmText numberOfLines={1} style={{ fontSize: 12, color: colors.textSub }}>
            {ex.muscleGroups.slice(0, 3).join(" · ")}
          </FmText>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <FmBadge cat={ex.category} />
            <FmText numberOfLines={1} style={{ flex: 1, fontSize: 11, color: colors.textMuted }}>
              {ex.equipment.map((e) => humanize(e)).join(", ")}
            </FmText>
          </View>
        </View>
      </FmCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  search: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 11,
    paddingLeft: 38,
    paddingRight: 40,
    fontFamily: fmFont("body", 400),
    fontSize: 14,
  },
  searchIcon: { position: "absolute", left: 12 },
  clear: { position: "absolute", right: 14 },
  select: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  option: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
  },
  empty: { alignItems: "center", gap: 10, paddingTop: 40 },
  card: { flexDirection: "row", alignItems: "center", gap: 14, padding: 12 },
  thumb: { width: 76, height: 76, borderRadius: 10 },
  pagination: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
