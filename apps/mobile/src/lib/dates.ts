import { format } from "date-fns";
import { ru } from "date-fns/locale/ru";

import type { Lang } from "./i18n";

export function formatDate(date: Date, pattern: string, lang: Lang): string {
  return format(date, pattern, lang === "ru" ? { locale: ru } : undefined);
}

/**
 * Calendar day ("2026-12-26" or an ISO string at UTC midnight) as a local date.
 * `new Date(iso)` would show the previous day west of UTC.
 */
export function parseDay(value: string): Date {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}
