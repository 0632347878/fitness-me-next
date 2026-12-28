"use client";

import { useState, useEffect, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePickerExercises } from "@/features/exercises/exercises.hooks";
import { T, Icon, FmBtn, FmBadge, FmExercisePicker } from "@/components/fm";
import { useLang, useT } from "@/lib/lang-context";
import { logSets, finishWorkout, type WorkoutSession, type WorkoutSet, type PrescribedSlot } from "../workouts.api";
import { groupSetsByExercise, withLoggedSets, type ExerciseGroup } from "../workouts.utils";
import { NoteModal } from "./NoteModal";
import { HistoryPanel } from "./HistoryPanel";
import styles from "./SetLogger.module.css";

// ─── Types ─────────────────────────────────────────────────────────────────────

type RowState = {
  id: number;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  done: boolean;
};


// ─── Helpers ───────────────────────────────────────────────────────────────────

function useElapsed(startedAt: string) {
  const [elapsed, setElapsed] = useState(() =>
    Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)
  );
  useEffect(() => {
    const interval = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, []);
  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}


// ─── SetRow ────────────────────────────────────────────────────────────────────

function SetRow({ row, index, onChange, onRemove, isNew }: {
  row: RowState;
  index: number;
  onChange: (r: RowState) => void;
  onRemove: () => void;
  isNew?: boolean;
}) {
  const { lang } = useLang();
  const kgLabel = lang === "ru" ? "кг" : "kg";
  const repsLabel = lang === "ru" ? "раз" : "reps";

  const rowClass = [
    styles.setRow,
    row.done ? styles.done : "",
    isNew ? styles.isNew : "",
  ].filter(Boolean).join(" ");

  return (
    <div className={rowClass}>
      <span className={styles.setIndex}>{index + 1}</span>

      <div className={styles.inputGroup}>
        <input
          type="number" min={0} step={2.5}
          value={row.weight ?? ""}
          placeholder="0"
          onChange={(e) => onChange({ ...row, weight: e.target.value === "" ? null : +e.target.value, done: false })}
          className={`${styles.numInput} ${styles.weightInput} ${row.weight != null ? styles.hasValue : ""}`}
        />
        <span className={styles.inputUnit}>{kgLabel}</span>
      </div>

      <div className={styles.divider} />

      <div className={`${styles.inputGroup} ${styles.reps}`}>
        <input
          type="number" min={0}
          value={row.reps ?? ""}
          placeholder="0"
          onChange={(e) => onChange({ ...row, reps: e.target.value === "" ? null : +e.target.value, done: false })}
          className={`${styles.numInput} ${styles.repsInput} ${row.reps != null ? styles.hasValue : ""}`}
        />
        <span className={styles.inputUnit}>{repsLabel}</span>
      </div>

      {row.done ? (
        <button className={`${styles.actionBtn} ${styles.undoBtn}`} onClick={onRemove}>
          <Icon.Check s={14} c={T.success} />
        </button>
      ) : (
        <button
          className={`${styles.actionBtn} ${styles.removeBtn}`}
          onClick={() => {
            if (row.weight != null || row.reps != null) onChange({ ...row, done: true });
            else onRemove();
          }}
        >—</button>
      )}
    </div>
  );
}

// ─── SetLogger ─────────────────────────────────────────────────────────────────

interface SetLoggerProps {
  // Accepts both the list shape (freestyle inline) and the detail shape
  // (guided, from /workouts/[id]). prescribed/kind are read defensively.
  session: WorkoutSession & { planLabel?: string | null; prescribed?: PrescribedSlot[] };
  allSessions: WorkoutSession[];
  initialExerciseId?: string;
  onDone: () => void;
}

export function SetLogger({ session, allSessions, initialExerciseId, onDone }: SetLoggerProps) {
  const qc = useQueryClient();
  const elapsed = useElapsed(session.startedAt);
  const { lang } = useLang();
  const t = useT();
  const nextId = useRef(100);

  const prescribed = session.prescribed ?? [];
  const isGuided = session.kind === "guided" && prescribed.length > 0;

  const [exerciseId, setExerciseId] = useState(initialExerciseId ?? "");
  const [exerciseName, setExerciseName] = useState("");
  // Which prescribed slot is being logged right now (guided only). Holds the
  // original prescribed exerciseId, so a swap can record substituteFor.
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  // The backend upserts on exercise + set number: a reused number overwrites a set.
  function nextSetNumber(forExercise: string, taken: { setNumber: number }[] = []) {
    const logged = session.sets.filter((s) => s.exercise.id === forExercise);
    return Math.max(0, ...[...logged, ...taken].map((s) => s.setNumber)) + 1;
  }
  const [rows, setRows] = useState<RowState[]>(() => [
    { id: 1, setNumber: nextSetNumber(initialExerciseId ?? ""), weight: null, reps: null, done: false },
  ]);
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Guided sessions list their own slots and have no picker.
  const picker = usePickerExercises(lang, !isGuided);
  const { exercises } = picker;

  const recentIds = [...new Map(
    allSessions
      .filter((s) => s.finishedAt)
      .flatMap((s) => s.sets.map((st) => st.exercise.id))
      .map((id) => [id, id])
  ).keys()].slice(0, 5);

  useEffect(() => {
    if (exerciseId && !exerciseName && exercises.length > 0) {
      const ex = exercises.find((e) => e.id === exerciseId);
      if (ex) {
        setExerciseName(ex.name);
        setRows([{ id: nextId.current++, setNumber: nextSetNumber(exerciseId), weight: null, reps: null, done: false }]);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercises.length]);

  function handleExerciseChange(id: string) {
    setExerciseId(id);
    setActiveSlotId(null);
    const ex = exercises.find((e) => e.id === id);
    setExerciseName(ex?.name ?? "");
    setRows([{ id: nextId.current++, setNumber: nextSetNumber(id), weight: null, reps: null, done: false }]);
    setNote("");
  }

  // Guided: tap a prescribed slot → seed one row per prescribed set, reps
  // pre-filled to the target so the user only fills weight and confirms.
  function handleSelectPrescribed(slot: PrescribedSlot) {
    setExerciseId(slot.exerciseId);
    setActiveSlotId(slot.exerciseId);
    setExerciseName(lang === "ru" ? (slot.nameRu ?? slot.name) : slot.name);
    const first = nextSetNumber(slot.exerciseId);
    const seeded: RowState[] = Array.from({ length: Math.max(1, slot.sets) }, (_, i) => ({
      id: nextId.current++,
      setNumber: first + i,
      weight: slot.targetWeight ?? null,
      reps: slot.repsMin,
      done: false,
    }));
    setRows(seeded);
    setNote("");
  }

  // How many sets already logged per prescribed exercise — drives the progress
  // pips in the guided list.
  const loggedCountByExercise = new Map<string, number>();
  for (const st of session.sets) {
    loggedCountByExercise.set(st.exercise.id, (loggedCountByExercise.get(st.exercise.id) ?? 0) + 1);
  }

  const { mutate: logSet, isPending: logging } = useMutation({
    mutationFn: () => logSets(
      session.id,
      rows
        .filter((r) => r.done || r.weight != null || r.reps != null)
        .map((r) => ({
          setNumber: r.setNumber,
          reps: r.reps ?? undefined,
          weight: r.weight ?? undefined,
          exerciseId,
          // Guided + logging a different exercise than the slot = a swap.
          ...(activeSlotId && activeSlotId !== exerciseId
            ? { isAlternative: true, substituteFor: activeSlotId }
            : {}),
        }))
    ),
    onSuccess: (data) => {
      // The response has no category; take it from what is already on screen.
      const saved = data.map((set) => ({
        ...set,
        exercise: {
          ...set.exercise,
          category: (prescribed.find((p) => p.exerciseId === set.exercise.id)?.category
            ?? exercises.find((e) => e.id === set.exercise.id)?.category
            ?? session.sets.find((s) => s.exercise.id === set.exercise.id)?.exercise.category
            ?? "STRENGTH") as WorkoutSet["exercise"]["category"],
        },
      }));
      qc.setQueryData<WorkoutSession>(["workout", session.id], (old) => old && withLoggedSets(old, saved));
      qc.setQueryData<WorkoutSession[]>(["workouts"], (list) =>
        list?.map((s) => (s.id === session.id ? withLoggedSets(s, saved) : s)));
      // Not if another exercise was picked while this one was saving.
      if (saved[0]?.exercise.id === exerciseId) {
        const next = nextSetNumber(saved[0].exercise.id, saved);
        setRows([{ id: nextId.current++, setNumber: next, weight: null, reps: null, done: false }]);
      }
      qc.invalidateQueries({ queryKey: ["workouts"] });
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
      // The guided page reads this one session; ["workouts"] does not match it.
      // Not awaited: the saved sets are already in the cache, a slow refetch must not block the next set.
      qc.invalidateQueries({ queryKey: ["workout", session.id] });
    },
  });

  const { mutate: finish, isPending: finishing } = useMutation({
    mutationFn: () => finishWorkout(session.id, note || undefined),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["workout", session.id] });
      qc.invalidateQueries({ queryKey: ["workouts"] });
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
      qc.invalidateQueries({ queryKey: ["workouts", "active"] });
      onDone();
    },
  });

  function addRow() {
    const last = rows[rows.length - 1];
    setRows((r) => [...r, {
      id: nextId.current++,
      setNumber: nextSetNumber(exerciseId, r),
      weight: last?.weight ?? null,
      reps: last?.reps ?? null,
      done: false,
    }]);
  }

  const doneSets = rows.filter((r) => r.done);
  const totalVol = doneSets.reduce((a, r) => a + (r.weight ?? 0) * (r.reps ?? 0), 0);
  const canLog = !!exerciseId && (doneSets.length > 0 || rows.some((r) => r.weight != null || r.reps != null));
  const loggedGroups = groupSetsByExercise(session.sets);

  return (
    <div className={styles.logger}>
      {/* Session header */}
      <div className={styles.sessionHeader}>
        <div>
          <div className={styles.activeBadge}>
            <div className={styles.activeDot} />
            <span className={styles.activeLabel}>{t.workouts.active}</span>
          </div>
          <span className={styles.elapsed}>{elapsed}</span>
        </div>
        <FmBtn variant="danger" size="sm" loading={finishing} onClick={() => finish()}>
          {t.workouts.finish}
        </FmBtn>
      </div>

      <div className={styles.body}>
        {isGuided ? (
          <>
            {/* Guided: the plan day's prescribed exercises */}
            {session.planLabel && (
              <div className={styles.guidedHeader}>
                <Icon.Chart s={14} c={T.accent} />
                <span className={styles.guidedLabel}>{session.planLabel}</span>
              </div>
            )}
            <div className={styles.slotList}>
              {prescribed.map((slot) => {
                const logged = loggedCountByExercise.get(slot.exerciseId) ?? 0;
                const active = activeSlotId === slot.exerciseId;
                const complete = logged >= slot.sets;
                return (
                  <button
                    key={slot.exerciseId}
                    type="button"
                    onClick={() => handleSelectPrescribed(slot)}
                    className={[
                      styles.slot,
                      active ? styles.slotActive : "",
                      complete ? styles.slotComplete : "",
                    ].filter(Boolean).join(" ")}
                  >
                    <div className={styles.slotMain}>
                      <span className={styles.slotName}>
                        {lang === "ru" ? (slot.nameRu ?? slot.name) : slot.name}
                      </span>
                      <span className={styles.slotRx}>
                        {slot.sets} × {slot.repsMin === slot.repsMax ? slot.repsMin : `${slot.repsMin}–${slot.repsMax}`}
                        {slot.targetWeight ? ` @ ${slot.targetWeight}${lang === "ru" ? " кг" : " kg"}` : ""}
                        {slot.rpe ? ` · RPE ${slot.rpe}` : ""}
                      </span>
                    </div>
                    <span className={styles.slotProgress}>
                      {complete ? <Icon.Check s={15} c={T.success} /> : `${logged}/${slot.sets}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <FmExercisePicker value={exerciseId} onChange={handleExerciseChange} {...picker} recentIds={recentIds} />
        )}

        {exerciseId && (
          <>
            {rows.map((row, i) => (
              <SetRow
                key={row.id}
                row={row}
                index={i}
                onChange={(updated) => setRows((r) => r.map((x, idx) => idx === i ? updated : x))}
                onRemove={() => setRows((r) => r.filter((_, idx) => idx !== i))}
                isNew={i === rows.length - 1 && rows.length > 1}
              />
            ))}

            {/* Note / Add set */}
            <div className={styles.actionRow}>
              <button
                className={`${styles.actionRowBtn} ${note ? styles.hasNote : ""}`}
                onClick={() => setShowNote(true)}
              >
                <Icon.Pencil s={13} c={note ? T.accent : T.textSub} />
                {lang === "ru" ? "Заметка" : "Note"}{note ? " ·" : ""}
              </button>
              <button className={styles.actionRowBtn} onClick={addRow}>
                <Icon.PlusCircle s={15} c={T.textSub} />
                {t.workouts.addSet}
              </button>
            </div>

            {/* History button */}
            <button className={styles.historyBtn} onClick={() => setShowHistory(true)}>
              <Icon.Calendar s={15} c={T.textSub} />
              <span className={styles.historyBtnLabel}>
                {lang === "ru" ? "История выполнений" : "Exercise history"}
              </span>
              <Icon.ChevRight s={14} c={T.textMuted} />
            </button>

            {/* Volume summary */}
            {doneSets.length > 0 && (
              <div className={styles.volumeSummary}>
                <span className={styles.volumeLabel}>
                  {doneSets.length} {lang === "ru"
                    ? `подход${doneSets.length > 1 ? "а" : ""} выполнено`
                    : `set${doneSets.length > 1 ? "s" : ""} done`}
                </span>
                {totalVol > 0 && (
                  <span className={styles.volumeValue}>
                    {totalVol} {lang === "ru" ? "кг" : "kg"}
                  </span>
                )}
              </div>
            )}

            <FmBtn onClick={() => logSet()} disabled={!canLog} loading={logging} className="w-full">
              {t.workouts.logSets}
            </FmBtn>
          </>
        )}

        {/* Logged this session */}
        {session.sets.length > 0 && (
          <div className={styles.loggedSection}>
            <span className={styles.loggedLabel}>
              {t.workouts.logged} · {session.sets.length}
            </span>
            <div className={styles.loggedList}>
              {loggedGroups.map((group) => (
                <div key={group.exerciseId} className={styles.loggedGroup}>
                  <div className={styles.loggedGroupBadge}>
                    <FmBadge cat={group.category} label={group.exerciseName} />
                  </div>
                  {group.sets.map((s, idx) => (
                    <div key={s.id} className={styles.loggedSetRow}>
                      <span className={styles.loggedSetNum}>{idx + 1}</span>
                      {s.weight != null && <span>{s.weight} {lang === "ru" ? "кг" : "kg"}</span>}
                      {s.reps   != null && <span>· {s.reps} {lang === "ru" ? "раз" : "reps"}</span>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showNote && (
        <NoteModal sessionId={session.id} value={note} onChange={setNote} onClose={() => setShowNote(false)} />
      )}
      {showHistory && (
        <HistoryPanel exerciseId={exerciseId} exerciseName={exerciseName} allSessions={allSessions} onClose={() => setShowHistory(false)} />
      )}
    </div>
  );
}

