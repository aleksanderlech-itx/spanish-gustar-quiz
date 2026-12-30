import { BANK as GUSTAR_BANK } from "./quiz-banks/gustar.ts";
import { BANK as SER_ESTAR_BANK } from "./quiz-banks/ser-estar.ts";
import { BANK as PRETERITE_IMPERFECT_BANK } from "./quiz-banks/preterite-imperfect.ts";
import { BANK as POR_PARA_BANK } from "./quiz-banks/por-para.ts";
import { BANK as OBJECT_PRONOUNS_BANK } from "./quiz-banks/object-pronouns.ts";
import { BANK as SABER_CONOCER_BANK } from "./quiz-banks/saber-conocer.ts";
import { BANK as REFLEXIVE_VERBS_BANK } from "./quiz-banks/reflexive-verbs.ts";
import { BANK as PRESENT_PERFECT_BANK } from "./quiz-banks/present-perfect.ts";
import { BANK as PRESENT_CONTINUOUS_BANK } from "./quiz-banks/present-continuous.ts";
import { BANK as CONDITIONALS_BANK } from "./quiz-banks/conditionals.ts";
import { BANK as MISSING_LETTERS_BANK } from "./quiz-banks/missing-letters.ts";
import { QUIZ_IDS, QUIZ_META, type QuizId } from "./quiz-meta.ts";
import { groupKeysOf, type ChartSpec, type QuizBank, type QuizConfigEntry } from "./quiz-bank.ts";

export type { ChartSpec, QuizBank, QuizConfigEntry };

export {
  DEFAULT_CHART_LABEL, DEFAULT_FILTER_LABEL, QUIZ_IDS, QUIZ_META, QUIZ_SLUGS, groupLabel, isQuizId, quizPath, resolveQuizId,
  type QuizId, type QuizMetaEntry,
} from "./quiz-meta.ts";

/** The heavy part of each quiz, from its own module in `quiz-banks/`. */
const QUIZ_BANKS: Record<QuizId, QuizBank> = {
  gustar: GUSTAR_BANK,
  "ser-estar": SER_ESTAR_BANK,
  "preterite-imperfect": PRETERITE_IMPERFECT_BANK,
  "por-para": POR_PARA_BANK,
  "object-pronouns": OBJECT_PRONOUNS_BANK,
  "saber-conocer": SABER_CONOCER_BANK,
  "reflexive-verbs": REFLEXIVE_VERBS_BANK,
  "present-perfect": PRESENT_PERFECT_BANK,
  "present-continuous": PRESENT_CONTINUOUS_BANK,
  conditionals: CONDITIONALS_BANK,
  "missing-letters": MISSING_LETTERS_BANK,
};

/** Every quiz's metadata joined with its bank. Pages that only need metadata import `quiz-meta.ts` instead. */
export const QUIZ_CONFIG = Object.fromEntries(
  QUIZ_IDS.map((id) => [id, { ...QUIZ_META[id], ...QUIZ_BANKS[id] }]),
) as Record<QuizId, QuizConfigEntry>;

/** The quiz's group keys, in the order its filter and chart list them. */
export const groupKeys = (quizId: QuizId): string[] => groupKeysOf(QUIZ_CONFIG[quizId].forms);
