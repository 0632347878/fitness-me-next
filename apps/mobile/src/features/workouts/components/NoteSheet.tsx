import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { FmBtn, FmField, FmNotice, FmSheet } from "../../../components/fm";
import { useCopy } from "../../../lib/copy";
import { apiErrorMessage } from "../../auth/authError";
import { updateSessionNotes } from "../workouts.api";

// Port of apps/web/src/features/workouts/components/NoteModal.tsx. Web hides a failed
// save; here the sheet stays open with the error so the note is not lost.
export function NoteSheet({
  sessionId,
  value,
  onSaved,
  onClose,
}: {
  sessionId: string;
  value: string;
  onSaved: (note: string) => void;
  onClose: () => void;
}) {
  const { L, actionFailed } = useCopy();
  const [text, setText] = useState(value);
  const save = useMutation({
    mutationFn: () => updateSessionNotes(sessionId, text.trim()),
    onSuccess: () => {
      onSaved(text.trim());
      onClose();
    },
  });

  return (
    <FmSheet visible onClose={onClose} closeLabel={L("Close", "Закрыть")}>
      <View style={{ gap: 12 }}>
        <FmField
          label={L("Note", "Заметка")}
          value={text}
          onChangeText={setText}
          autoFocus
          multiline
          maxLength={2000}
          placeholder={L("Add a note to this workout…", "Добавь заметку к тренировке…")}
          style={styles.input}
        />
        {save.error ? <FmNotice>{apiErrorMessage(save.error, actionFailed)}</FmNotice> : null}
        <FmBtn loading={save.isPending} onPress={() => save.mutate()}>
          {L("Save", "Сохранить")}
        </FmBtn>
      </View>
    </FmSheet>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 84, maxHeight: 180, textAlignVertical: "top" },
});
