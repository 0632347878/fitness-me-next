/** Russian gym words and the English words that exercise names use for them. */
const RU_TERMS: Array<[RegExp, string[]]> = [
  [/^жим/,           ["press"]],
  [/присед|присяд/,  ["squat"]],
  [/тяга/,           ["deadlift", "row", "pull"]],
  [/подтяг/,         ["pull-up", "pullup", "chin"]],
  [/отжим/,          ["push-up", "pushup", "dip"]],
  [/выпад/,          ["lunge"]],
  [/скручива/,       ["crunch", "twist"]],
  [/планка/,         ["plank"]],
  [/разводк/,        ["fly", "flye", "lateral"]],
  [/подъем/,         ["raise", "lift"]],
  [/сгибан/,         ["curl", "flex"]],
  [/разгибан/,       ["extension", "extend"]],
  [/толчок/,         ["push", "press", "clean"]],
  [/рывок/,          ["snatch"]],
  [/махи|мах/,       ["swing", "raise", "kick"]],
  [/шраги/,          ["shrug"]],
  [/икры|икра/,      ["calf", "calves"]],
  [/ягодич/,         ["glute", "hip thrust"]],
  [/грудь|грудн/,    ["chest", "pec"]],
  [/спин/,           ["row", "pulldown", "lower back", "middle back", "upper back", "back extension", "back fly"]],
  [/плечи|плечо/,    ["shoulder", "delt"]],
  [/бицепс/,         ["bicep"]],
  [/трицепс/,        ["tricep"]],
  [/пресс/,          ["abs", "core", "crunch"]],
  [/ног[иа]/,        ["leg", "squat"]],
  [/гантел/,         ["dumbbell"]],
  [/штанг/,          ["barbell", "ez-bar"]],
  [/блок/,           ["cable", "pulley"]],
  [/турник/,         ["pull-up", "pullup", "chin-up"]],
  [/брусья/,         ["dip", "parallel"]],
];

const normalize = (text: string) => text.toLowerCase().replace(/ё/g, "е");

/** At the start of a word only: "row" must not match "narrow" or "throw". */
const hasWord = (name: string, word: string) => new RegExp(`\\b${word}`).test(name);

/**
 * A matcher for the exercise pickers: the query is part of one of the names, or
 * every word of it is, directly or through its English equivalents.
 */
export function exerciseMatcher(search: string) {
  const query = normalize(search.trim());
  const words = query.split(/\s+/).map((word) => ({
    word,
    english: RU_TERMS.filter(([pattern]) => pattern.test(word)).flatMap(([, list]) => list),
  }));
  const translated = words.some((w) => w.english.length > 0);

  return (...names: Array<string | null | undefined>) => {
    const all = names.filter((n): n is string => !!n).map(normalize);
    if (all.some((name) => name.includes(query))) return true;
    return translated && words.every(({ word, english }) =>
      all.some((name) => name.includes(word) || english.some((e) => hasWord(name, e))),
    );
  };
}
