import type { Lang } from "./i18n";
import { useLang } from "./lang-context";

// Copy that is not in the shared dictionary. Several web components (today's plan,
// programs, the exercise picker) are English only; the app offers Russian, so
// those strings are translated here.
export function useCopy() {
  const { lang } = useLang();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  return {
    lang,
    L,
    loadFailed: {
      title: L("Could not load", "Не удалось загрузить"),
      body: L("Check your connection and try again.", "Проверь соединение и попробуй ещё раз."),
      retryLabel: L("Try again", "Повторить"),
    },
    actionFailed: L(
      "Something went wrong. Please try again.",
      "Что-то пошло не так. Попробуй ещё раз.",
    ),
  };
}

/** Exercise name in the app language. */
export function exerciseName(
  exercise: { name: string; nameRu?: string | null },
  lang: Lang,
): string {
  return lang === "ru" ? (exercise.nameRu ?? exercise.name) : exercise.name;
}
