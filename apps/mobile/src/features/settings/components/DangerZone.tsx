import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { View } from "react-native";

import { FmBtn, FmCaps, FmNotice, FmText } from "../../../components/fm";
import { useCopy } from "../../../lib/copy";
import { useT } from "../../../lib/lang-context";
import { useTheme, withAlpha } from "../../../theme";
import { apiErrorMessage } from "../../auth/authError";
import { deleteAllWorkouts } from "../../workouts/workouts.api";

// Port of apps/web/src/features/settings/components/DangerZone.tsx. Web hides a failed
// reset; here the error is shown.
export function DangerZone() {
  const { settings: s } = useT();
  const { colors } = useTheme();
  const { actionFailed } = useCopy();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const reset = useMutation({
    mutationFn: deleteAllWorkouts,
    // Sessions, stats, today's plan and open session details all change.
    onSuccess: () => queryClient.invalidateQueries(),
    onSettled: () => setConfirming(false),
  });

  return (
    <View
      style={{
        gap: 10,
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: withAlpha(colors.danger, 0.13),
        backgroundColor: colors.bg,
      }}
    >
      <FmCaps size={15} em={0.04}>
        {s.resetHistory}
      </FmCaps>
      <FmText style={{ fontSize: 13, lineHeight: 20, color: colors.textSub }}>
        {s.resetHistoryDesc}
      </FmText>
      {reset.isSuccess ? (
        <FmText
          accessibilityLiveRegion="polite"
          weight={600}
          style={{ fontSize: 13, color: colors.success }}
        >
          {`✓ ${s.resetDone}`}
        </FmText>
      ) : confirming ? (
        <View style={{ gap: 10 }}>
          <FmCaps size={14} em={0.04} color={colors.danger}>
            {s.resetConfirmTitle}
          </FmCaps>
          <FmText style={{ fontSize: 12, lineHeight: 18, color: colors.textSub }}>
            {s.resetConfirmDesc}
          </FmText>
          <FmBtn
            variant="danger"
            size="sm"
            loading={reset.isPending}
            onPress={() => reset.mutate()}
          >
            {s.confirmReset}
          </FmBtn>
          <FmBtn
            variant="ghost"
            size="sm"
            disabled={reset.isPending}
            onPress={() => setConfirming(false)}
          >
            {s.cancelReset}
          </FmBtn>
        </View>
      ) : (
        <FmBtn variant="ghost" size="sm" onPress={() => setConfirming(true)}>
          {s.resetHistory}
        </FmBtn>
      )}
      {reset.error ? <FmNotice>{apiErrorMessage(reset.error, actionFailed)}</FmNotice> : null}
    </View>
  );
}
