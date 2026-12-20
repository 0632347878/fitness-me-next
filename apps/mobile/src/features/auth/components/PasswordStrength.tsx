import { StyleSheet, View } from "react-native";

import { FmText } from "../../../components/fm";
import { fmConstants, palettes } from "../../../theme";

const c = palettes.dark;

// Port of the password strength logic in
// apps/web/src/features/auth/components/RegisterForm.tsx:15-52 and
// RegisterForm.module.css:100-158.
function getStrength(pw: string) {
  const hasLen = pw.length >= 8;
  const hasNum = /\d/.test(pw);
  const hasLetter = /[a-zA-Z]/.test(pw);
  const score = [hasLen, hasNum, hasLetter].filter(Boolean).length;
  return { score, hasLen, hasNum, hasLetter };
}

// RegisterForm.tsx:22 (#ef4444, oklch(0.72 0.18 35), #4ade80)
const STRENGTH_COLORS = [c.danger, c.accent, fmConstants.strengthStrong] as const;
const STRENGTH_LABELS = ["Weak", "Fair", "Strong"] as const;

export function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const { score, hasLen, hasNum, hasLetter } = getStrength(password);
  // RegisterForm.tsx:28 falls back to #3e3e52
  const color = STRENGTH_COLORS[score - 1] ?? fmConstants.authInputBorder;
  const label = STRENGTH_LABELS[score - 1] ?? "";
  return (
    <View style={styles.wrap}>
      <View style={styles.bars}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={[
              styles.bar,
              i < score && { backgroundColor: color },
            ]}
          />
        ))}
      </View>
      {label ? (
        <FmText
          weight={500}
          accessibilityLiveRegion="polite"
          style={[styles.label, { color }]}
        >
          {label}
        </FmText>
      ) : null}
      <View style={styles.checks}>
        {[
          { ok: hasLen, text: "At least 8 characters" },
          { ok: hasLetter, text: "Contains a letter" },
          { ok: hasNum, text: "Contains a number" },
        ].map(({ ok, text }) => (
          <View key={text} style={styles.checkRow}>
            <View style={[styles.checkDot, ok && styles.checkDotOk]}>
              {ok ? <FmText style={styles.checkMark}>✓</FmText> : null}
            </View>
            <FmText style={[styles.checkText, ok && styles.checkTextOk]}>
              {text}
            </FmText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // RegisterForm.module.css:101-106
  wrap: { marginTop: 8, gap: 6 },
  // :107-110
  bars: { flexDirection: "row", gap: 5 },
  // :111-117 (colour transition 0.3s not ported)
  bar: {
    flex: 1,
    height: 3,
    borderRadius: 4,
    backgroundColor: fmConstants.authInputBorder,
  },
  // :119-124 (weight 500 is passed to FmText)
  label: { fontSize: 11 },
  // :125-129
  checks: { gap: 4 },
  // :130-134
  checkRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  // :135-148
  checkDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: c.textMuted,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  checkMark: { fontSize: 9, lineHeight: 9, color: c.bg },
  // :149-152
  checkDotOk: {
    borderColor: fmConstants.strengthStrong,
    backgroundColor: fmConstants.strengthStrong,
  },
  // :153-157
  checkText: { fontSize: 12, color: c.textMuted },
  // :158
  checkTextOk: { color: c.textSub },
});
