import { addMonths, eachDayOfInterval, endOfMonth, format, startOfMonth } from "date-fns";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { formatDate, parseDay } from "../../lib/dates";
import { useCopy } from "../../lib/copy";
import { fmConstants, useTheme } from "../../theme";
import { FmCaps } from "./FmCaps";
import { FmSheet } from "./FmSheet";
import { FmText } from "./FmText";
import { Icon } from "./Icon";

// Replaces the web `<input type="date">` with a month grid in a sheet, so no
// native date-picker module is needed. Values are local "yyyy-MM-dd" strings.
export function FmDateField({
  label,
  value,
  onChange,
  min,
  max,
  placeholder,
}: {
  label: string;
  value: string | null;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  placeholder?: string;
}) {
  const { colors } = useTheme();
  const { lang, L } = useCopy();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => startOfMonth(new Date()));

  const days = eachDayOfInterval({ start: month, end: endOfMonth(month) });
  const offset = (month.getDay() + 6) % 7; // Monday first
  const weekdays = lang === "ru" ? "ПВСЧПСВ" : "MTWTFSS";
  const prevDisabled = Boolean(min && format(month, "yyyy-MM") <= min.slice(0, 7));
  const nextDisabled = Boolean(max && format(month, "yyyy-MM") >= max.slice(0, 7));

  function show() {
    setMonth(startOfMonth(value ? parseDay(value) : new Date()));
    setOpen(true);
  }

  return (
    <View style={{ gap: 6 }}>
      <FmCaps size={11} em={0.1} color={colors.textMuted}>
        {label}
      </FmCaps>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: value ? formatDate(parseDay(value), "d MMM yyyy", lang) : undefined }}
        onPress={show}
        style={[
          styles.trigger,
          {
            backgroundColor: colors.bgInput,
            borderColor: open ? colors.accent : colors.border,
          },
        ]}
      >
        <FmText style={{ fontSize: 14, color: value ? colors.textPrimary : colors.textMuted }}>
          {value
            ? formatDate(parseDay(value), "d MMM yyyy", lang)
            : (placeholder ?? L("Choose a date", "Выбери дату"))}
        </FmText>
        <Icon.Calendar s={15} c={colors.textSub} />
      </Pressable>

      <FmSheet visible={open} onClose={() => setOpen(false)} closeLabel={L("Close", "Закрыть")}>
        <View style={styles.monthRow}>
          <MonthButton
            label={L("Previous month", "Предыдущий месяц")}
            disabled={prevDisabled}
            onPress={() => setMonth((m) => addMonths(m, -1))}
          >
            <Icon.ChevLeft s={18} c={colors.textPrimary} />
          </MonthButton>
          <FmCaps size={18} weight={800}>
            {formatDate(month, "LLLL yyyy", lang)}
          </FmCaps>
          <MonthButton
            label={L("Next month", "Следующий месяц")}
            disabled={nextDisabled}
            onPress={() => setMonth((m) => addMonths(m, 1))}
          >
            <Icon.ChevRight s={18} c={colors.textPrimary} />
          </MonthButton>
        </View>
        <View style={styles.grid}>
          {weekdays.split("").map((day, i) => (
            <View key={`w${i}`} style={styles.cell}>
              <FmCaps size={11} color={colors.textMuted}>
                {day}
              </FmCaps>
            </View>
          ))}
          {Array.from({ length: offset }, (_, i) => (
            <View key={`o${i}`} style={styles.cell} />
          ))}
          {days.map((day) => {
            const iso = format(day, "yyyy-MM-dd");
            const disabled = Boolean((min && iso < min) || (max && iso > max));
            const selected = iso === value;
            return (
              <Pressable
                key={iso}
                accessibilityRole="button"
                accessibilityLabel={formatDate(day, "d MMMM yyyy", lang)}
                accessibilityState={{ selected, disabled }}
                disabled={disabled}
                onPress={() => {
                  onChange(iso);
                  setOpen(false);
                }}
                style={styles.cell}
              >
                <View style={[styles.day, selected && { backgroundColor: colors.accent }]}>
                  <FmText
                    weight={600}
                    style={{
                      fontSize: 15,
                      color: selected ? fmConstants.onAccent : colors.textPrimary,
                      opacity: disabled ? 0.3 : 1,
                    }}
                  >
                    {day.getDate()}
                  </FmText>
                </View>
              </Pressable>
            );
          })}
        </View>
      </FmSheet>
    </View>
  );
}

function MonthButton({
  label,
  disabled,
  onPress,
  children,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.monthBtn, disabled && { opacity: 0.3 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  trigger: {
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  monthBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: `${100 / 7}%`, height: 44, alignItems: "center", justifyContent: "center" },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
});
