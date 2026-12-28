import { useMutation, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@fitness-me/shared/query-keys";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import {
  FmBadge,
  FmBtn,
  FmCaps,
  FmCard,
  FmExercisePicker,
  FmNotice,
  FmText,
  Icon,
} from "../../../components/fm";
import { exerciseName, useCopy } from "../../../lib/copy";
import { useT } from "../../../lib/lang-context";
import { toNumber } from "../../../lib/numbers";
import { useTheme } from "../../../theme";
import { apiErrorMessage } from "../../auth/authError";
import { getAllExercises } from "../../exercises/exercises.api";
import { useSessionSync } from "../useSessionSync";
import {
  finishWorkout,
  logSets,
  type PrescribedSlot,
  type WorkoutSession,
} from "../workouts.api";
import { groupSetsByExercise } from "../workouts.utils";
import { HistoryPanel } from "./HistoryPanel";
import { NoteSheet } from "./NoteSheet";
import { SetRow, type RowState } from "./SetRow";

function useElapsed(startedAt: string) {
  // Recomputed from the clock: timers pause while the app is in the background.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);
  const seconds = Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  const hours = Math.floor(seconds / 3600);
  const rest = `${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
  return hours ? `${hours}:${rest}` : rest;
}

type Props = {
  // List shape for freestyle sessions, detail shape for guided ones.
  session: WorkoutSession & { planLabel?: string | null; prescribed?: PrescribedSlot[] };
  allSessions: WorkoutSession[];
  initialExerciseId?: string;
  onDone: () => void;
};

// Port of apps/web/src/features/workouts/components/SetLogger.tsx.
// The caller sets `key={session.id}`: the rows belong to one session.
export function SetLogger({ session, allSessions, initialExerciseId = "", onDone }: Props) {
  const { colors } = useTheme();
  const { L, lang, actionFailed } = useCopy();
  const t = useT();
  const sync = useSessionSync();
  const elapsed = useElapsed(session.startedAt);

  const prescribed = session.prescribed ?? [];
  const isGuided = session.kind === "guided" && prescribed.length > 0;

  const nextId = useRef(1);
  // Highest set number handed out per exercise. The API replaces a set that has the
  // same number, so a number is never given to two rows. A row keeps its number, which
  // makes repeating a failed request safe.
  const loggedSets = (id: string) => session.sets.filter((s) => s.exercise.id === id);
  const loggedCount = (id: string) => loggedSets(id).length;
  const highestLogged = (id: string) => Math.max(0, ...loggedSets(id).map((s) => s.setNumber));
  const firstRow: RowState = {
    id: 0,
    setNumber: highestLogged(initialExerciseId) + 1,
    weight: "",
    reps: "",
    done: false,
    touched: false,
  };
  const lastNumber = useRef<Record<string, number>>({ [initialExerciseId]: firstRow.setNumber });

  function newRow(id: string, weight = "", reps = ""): RowState {
    const setNumber = Math.max(lastNumber.current[id] ?? 0, highestLogged(id)) + 1;
    lastNumber.current[id] = setNumber;
    return { id: nextId.current++, setNumber, weight, reps, done: false, touched: false };
  }

  const [exerciseId, setExerciseId] = useState(initialExerciseId);
  // Rows per exercise: switching to another one keeps what was typed.
  const [drafts, setDrafts] = useState<Record<string, RowState[]>>(
    initialExerciseId ? { [initialExerciseId]: [firstRow] } : {},
  );
  const rows = drafts[exerciseId] ?? [];
  const setRows = (update: (rows: RowState[]) => RowState[]) =>
    setDrafts((current) => ({ ...current, [exerciseId]: update(current[exerciseId] ?? []) }));
  const [note, setNote] = useState(session.notes ?? "");
  const [panel, setPanel] = useState<"note" | "history" | null>(null);

  const { data: catalogue = [] } = useQuery({
    queryKey: queryKeys.exercises.allByLang(lang),
    queryFn: () => getAllExercises(lang),
    staleTime: Infinity,
    enabled: !isGuided,
  });
  const exercises = catalogue.map((ex) => ({
    ...ex,
    name: exerciseName(ex, lang),
    altName: lang === "ru" ? ex.name : ex.nameRu,
  }));
  const slot = prescribed.find((s) => s.exerciseId === exerciseId);
  const selected = slot ?? catalogue.find((e) => e.id === exerciseId);

  const recentIds = [
    ...new Set(
      allSessions.filter((s) => s.finishedAt).flatMap((s) => s.sets.map((st) => st.exercise.id)),
    ),
  ].slice(0, 5);

  function open(id: string, createRows: () => RowState[]) {
    setExerciseId(id);
    if (!drafts[id]) {
      const created = createRows();
      setDrafts((current) => ({ ...current, [id]: created }));
    }
  }

  const selectExercise = (id: string) => open(id, () => [newRow(id)]);

  // Guided: one row per set that is still to do, reps and weight pre-filled.
  function selectSlot(next: PrescribedSlot) {
    const id = next.exerciseId;
    const left = Math.max(1, next.sets - loggedCount(id));
    const weight = next.targetWeight ? String(next.targetWeight) : "";
    open(id, () => Array.from({ length: left }, () => newRow(id, weight, String(next.repsMin))));
  }

  function addRow() {
    const last = rows[rows.length - 1];
    const row = newRow(exerciseId, last?.weight, last?.reps);
    setRows((current) => [...current, row]);
  }

  async function send(selection: Record<string, RowState[]>) {
    const sets = Object.entries(selection).flatMap(([id, picked]) =>
      picked.map((row) => ({
        exerciseId: id,
        setNumber: row.setNumber,
        reps: toNumber(row.reps) ?? undefined,
        weight: toNumber(row.weight) ?? undefined,
      })),
    );
    if (!sets.length) return;
    await logSets(session.id, sets);
    // Sent rows go away, so a later retry cannot send them again.
    const sent = new Set(Object.values(selection).flatMap((picked) => picked.map((r) => r.id)));
    const blank = rows.every((row) => sent.has(row.id)) ? [newRow(exerciseId)] : [];
    setDrafts((current) =>
      Object.fromEntries(
        Object.entries(current).flatMap(([id, list]) => {
          const left = list.filter((row) => !sent.has(row.id));
          if (left.length) return [[id, left]];
          return id === exerciseId ? [[id, blank]] : [];
        }),
      ),
    );
  }

  const doneRows = rows.filter((row) => row.done);
  const filledRows = rows.filter((row) => row.weight || row.reps);
  // Confirmed sets only; if none is confirmed, everything that is filled in (as web).
  const toLog = doneRows.length ? doneRows : filledRows;

  const log = useMutation({
    mutationFn: () => send({ [exerciseId]: toLog }),
    onSuccess: () => sync(session.id),
  });
  const finish = useMutation({
    // Web drops sets that were not logged yet. Save the confirmed and the typed ones of
    // every exercise first; rows that are only pre-filled were not done.
    mutationFn: async () => {
      const unsaved = Object.entries(drafts).map(([id, list]) => [
        id,
        list.filter((row) => row.done || (row.touched && (row.weight || row.reps))),
      ]);
      await send(Object.fromEntries(unsaved));
      await finishWorkout(session.id, note.trim() || undefined);
    },
    onSuccess: () => {
      void sync(session.id);
      onDone();
    },
    onError: () => sync(session.id),
  });
  const busy = log.isPending || finish.isPending;
  const failure = log.error ?? finish.error;

  const volume = doneRows.reduce(
    (sum, row) => sum + (toNumber(row.weight) ?? 0) * (toNumber(row.reps) ?? 0),
    0,
  );
  const kg = L("kg", "кг");
  const reps = L("reps", "раз");

  // Guided: shown right under the chosen exercise, so the inputs stay on screen
  // (web puts them below the whole list).
  const entry = exerciseId ? (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 6 }}>
        {rows.map((row, i) => (
          <SetRow
            key={row.id}
            row={row}
            index={i}
            onChange={(next) =>
              setRows((current) => current.map((r) => (r.id === row.id ? next : r)))
            }
            onRemove={() => setRows((current) => current.filter((r) => r.id !== row.id))}
          />
        ))}
      </View>

      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setPanel("note")}
          style={[
            styles.actionBtn,
            { borderRightWidth: 1, borderRightColor: colors.border },
          ]}
        >
          <Icon.Pencil s={13} c={note ? colors.accent : colors.textSub} />
          <FmText
            weight={500}
            style={{ fontSize: 13, color: note ? colors.accent : colors.textSub }}
          >
            {L("Note", "Заметка")}
          </FmText>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={addRow} style={styles.actionBtn}>
          <Icon.PlusCircle s={15} c={colors.textSub} />
          <FmText weight={500} style={{ fontSize: 13, color: colors.textSub }}>
            {t.workouts.addSet}
          </FmText>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => setPanel("history")}
        style={[styles.history, { backgroundColor: colors.bg, borderColor: colors.border }]}
      >
        <Icon.Calendar s={15} c={colors.textSub} />
        <FmText weight={500} style={{ flex: 1, fontSize: 13, color: colors.textSub }}>
          {L("Exercise history", "История выполнений")}
        </FmText>
        <Icon.ChevRight s={14} c={colors.textMuted} />
      </Pressable>

      {doneRows.length ? (
        <View
          style={[
            styles.volume,
            { backgroundColor: colors.accentDim, borderColor: colors.accentMid },
          ]}
        >
          <FmText style={{ fontSize: 12, color: colors.textSub }}>
            {L(
              `${doneRows.length} set${doneRows.length > 1 ? "s" : ""} done`,
              `Выполнено подходов: ${doneRows.length}`,
            )}
          </FmText>
          {volume > 0 ? (
            <FmCaps size={18} weight={800} color={colors.accent}>
              {`${volume} ${kg}`}
            </FmCaps>
          ) : null}
        </View>
      ) : null}

      <FmBtn
        disabled={!toLog.length || busy}
        loading={log.isPending}
        onPress={() => log.mutate()}
      >
        {t.workouts.logSets}
      </FmBtn>
    </View>
  ) : null;

  return (
    <FmCard style={{ borderRadius: 16 }}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View>
          <View style={styles.active}>
            <View style={[styles.dot, { backgroundColor: colors.success }]} />
            <FmCaps size={13} em={0.08} color={colors.success}>
              {t.workouts.active}
            </FmCaps>
          </View>
          <FmCaps size={26} weight={900} style={{ fontVariant: ["tabular-nums"] }}>
            {elapsed}
          </FmCaps>
        </View>
        <FmBtn
          variant="danger"
          size="sm"
          disabled={busy}
          loading={finish.isPending}
          onPress={() => finish.mutate()}
        >
          {t.workouts.finish}
        </FmBtn>
      </View>

      <View style={styles.body}>
        {isGuided ? (
          <>
            {session.planLabel ? (
              <View style={styles.planLabel}>
                <Icon.Chart s={14} c={colors.accent} />
                <FmCaps size={14} em={0.05} style={{ flex: 1 }}>
                  {session.planLabel}
                </FmCaps>
              </View>
            ) : null}
            <View style={{ gap: 8 }}>
              {prescribed.map((item) => (
                <View key={item.exerciseId} style={{ gap: 8 }}>
                  <Slot
                    slot={item}
                    logged={loggedCount(item.exerciseId)}
                    active={item === slot}
                    onPress={() => selectSlot(item)}
                  />
                  {item === slot ? entry : null}
                </View>
              ))}
            </View>
          </>
        ) : (
          <FmExercisePicker
            value={exerciseId}
            onChange={selectExercise}
            exercises={exercises}
            recentIds={recentIds}
          />
        )}

        {isGuided && slot ? null : entry}

        {failure ? <FmNotice>{apiErrorMessage(failure, actionFailed)}</FmNotice> : null}

        {session.sets.length ? (
          <View style={[styles.logged, { borderTopColor: colors.border }]}>
            <FmCaps size={10} em={0.08} color={colors.textMuted}>
              {`${t.workouts.logged} · ${session.sets.length}`}
            </FmCaps>
            {groupSetsByExercise(session.sets).map((group) => (
              <View key={group.exerciseId} style={{ gap: 4 }}>
                <View style={{ flexDirection: "row" }}>
                  <FmBadge cat={group.category} label={group.exerciseName} />
                </View>
                {group.sets.map((set, i) => (
                  <FmText key={set.id} style={[styles.loggedSet, { color: colors.textSub }]}>
                    {[
                      `${i + 1}.`,
                      set.weight != null ? `${set.weight} ${kg}` : "",
                      set.reps != null ? `· ${set.reps} ${reps}` : "",
                    ]
                      .filter(Boolean)
                      .join("  ")}
                  </FmText>
                ))}
              </View>
            ))}
          </View>
        ) : null}
      </View>

      {panel === "note" ? (
        <NoteSheet
          sessionId={session.id}
          value={note}
          onSaved={setNote}
          onClose={() => setPanel(null)}
        />
      ) : null}
      {panel === "history" ? (
        <HistoryPanel
          exerciseId={exerciseId}
          name={selected ? exerciseName(selected, lang) : ""}
          allSessions={allSessions}
          onClose={() => setPanel(null)}
        />
      ) : null}
    </FmCard>
  );
}

function Slot({
  slot,
  logged,
  active,
  onPress,
}: {
  slot: PrescribedSlot;
  logged: number;
  active: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const { L, lang } = useCopy();
  const complete = logged >= slot.sets;
  const reps = slot.repsMin === slot.repsMax ? slot.repsMin : `${slot.repsMin}–${slot.repsMax}`;
  const name = exerciseName(slot, lang);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${logged}/${slot.sets}`}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.slot,
        {
          borderColor: active ? colors.accent : colors.border,
          backgroundColor: active ? colors.accentDim : colors.bgCard,
          opacity: complete ? 0.6 : 1,
        },
      ]}
    >
      <View style={{ flex: 1, gap: 3 }}>
        <FmText weight={600} numberOfLines={2} style={{ fontSize: 14 }}>
          {name}
        </FmText>
        <FmText font="display" weight={600} style={{ fontSize: 13, color: colors.textSub }}>
          {[
            `${slot.sets} × ${reps}`,
            slot.targetWeight ? ` @ ${slot.targetWeight} ${L("kg", "кг")}` : "",
            slot.rpe ? ` · RPE ${slot.rpe}` : "",
          ].join("")}
        </FmText>
      </View>
      {complete ? (
        <Icon.Check s={15} c={colors.success} />
      ) : (
        <FmCaps size={14} weight={800} color={colors.textMuted}>
          {`${logged}/${slot.sets}`}
        </FmCaps>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  active: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  body: { paddingVertical: 14, paddingHorizontal: 16, gap: 12 },
  planLabel: { flexDirection: "row", alignItems: "center", gap: 7 },
  slot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  actions: { flexDirection: "row", borderTopWidth: 1 },
  actionBtn: {
    flex: 1,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  history: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  volume: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  logged: { borderTopWidth: 1, paddingTop: 12, gap: 10 },
  loggedSet: { fontSize: 13, paddingLeft: 6 },
});
