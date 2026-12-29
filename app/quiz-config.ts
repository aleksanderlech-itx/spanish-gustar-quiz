import { ALL_QUESTIONS, VERB_FORMS } from "./quiz-data.ts";
import { PRETERITE_IMPERFECT_FORMS, PRETERITE_IMPERFECT_QUESTIONS } from "./preterite-imperfect-data.ts";
import { SER_ESTAR_FORMS, SER_ESTAR_QUESTIONS } from "./ser-estar-data.ts";
import { POR_PARA_FORMS, POR_PARA_QUESTIONS } from "./por-para-data.ts";
import { OBJECT_PRONOUN_FORMS, OBJECT_PRONOUN_QUESTIONS } from "./object-pronouns-data.ts";
import { SABER_CONOCER_FORMS, SABER_CONOCER_QUESTIONS } from "./saber-conocer-data.ts";
import { REFLEXIVE_FORMS, REFLEXIVE_VERB_QUESTIONS } from "./reflexive-verbs-data.ts";
import { PRESENT_PERFECT_FORMS, PRESENT_PERFECT_QUESTIONS } from "./present-perfect-data.ts";
import { PRESENT_CONTINUOUS_FORMS, PRESENT_CONTINUOUS_QUESTIONS } from "./present-continuous-data.ts";
import { CONDITIONALS_FORMS, CONDITIONALS_QUESTIONS } from "./conditionals-data.ts";
import { MISSING_LETTERS_FORMS, MISSING_LETTERS_QUESTIONS } from "./missing-letters-data.ts";
import { CHART_BLOCKS, type ChartBlocks } from "./chart-blocks.ts";
import { PRETERITE_IMPERFECT_REGULARITY } from "./preterite-imperfect-data.ts";
import type { Question } from "./quiz-data";
import { QUIZ_IDS, QUIZ_META, type QuizId, type QuizMetaEntry } from "./quiz-meta.ts";

export {
  DEFAULT_CHART_LABEL, DEFAULT_FILTER_LABEL, QUIZ_IDS, QUIZ_META, QUIZ_SLUGS, groupLabel, isQuizId, quizPath, resolveQuizId,
  type QuizId, type QuizMetaEntry,
} from "./quiz-meta.ts";

/**
 * A quiz's reference chart (issue #151). `sections`: "shared" is one section for the whole topic; "group" is
 * the asked group's section, or one per group; "group-or-shared" is the asked group's section, or one shared
 * section. `link`: where the topic page's chart link goes, the chart page or the topic's own explainer.
 */
export type ChartSpec = {
  blocks: ChartBlocks;
  sections: "shared" | "group" | "group-or-shared";
  link: "chart" | "explainer";
  /** Verified regular/irregular labels, shown as a badge on a single verb's chart. */
  regularity?: Record<string, string>;
};

type QuizConfigEntry = QuizMetaEntry & {
  questions: Question[];
  forms: Record<string, [string, string]>;
  chart: ChartSpec;
};

/** The heavy part of each quiz: its question bank, forms table and reference chart. */
const QUIZ_BANKS: Record<QuizId, Pick<QuizConfigEntry, "questions" | "forms" | "chart">> = {
  gustar: { questions: ALL_QUESTIONS, forms: VERB_FORMS, chart: { blocks: CHART_BLOCKS.gustar, sections: "group", link: "chart" } },
  "ser-estar": { questions: SER_ESTAR_QUESTIONS, forms: SER_ESTAR_FORMS, chart: { blocks: CHART_BLOCKS.serEstar, sections: "group", link: "chart" } },
  "preterite-imperfect": { questions: PRETERITE_IMPERFECT_QUESTIONS, forms: PRETERITE_IMPERFECT_FORMS, chart: { blocks: CHART_BLOCKS.preteriteImperfect, sections: "group", link: "chart", regularity: PRETERITE_IMPERFECT_REGULARITY } },
  "por-para": { questions: POR_PARA_QUESTIONS, forms: POR_PARA_FORMS, chart: { blocks: CHART_BLOCKS.porPara, sections: "shared", link: "explainer" } },
  "object-pronouns": { questions: OBJECT_PRONOUN_QUESTIONS, forms: OBJECT_PRONOUN_FORMS, chart: { blocks: CHART_BLOCKS.objectPronouns, sections: "group", link: "chart" } },
  "saber-conocer": { questions: SABER_CONOCER_QUESTIONS, forms: SABER_CONOCER_FORMS, chart: { blocks: CHART_BLOCKS.saberConocer, sections: "group-or-shared", link: "chart" } },
  "reflexive-verbs": { questions: REFLEXIVE_VERB_QUESTIONS, forms: REFLEXIVE_FORMS, chart: { blocks: CHART_BLOCKS.reflexive, sections: "shared", link: "chart" } },
  "present-perfect": { questions: PRESENT_PERFECT_QUESTIONS, forms: PRESENT_PERFECT_FORMS, chart: { blocks: CHART_BLOCKS.presentPerfect, sections: "shared", link: "chart" } },
  "present-continuous": { questions: PRESENT_CONTINUOUS_QUESTIONS, forms: PRESENT_CONTINUOUS_FORMS, chart: { blocks: CHART_BLOCKS.presentContinuous, sections: "shared", link: "chart" } },
  conditionals: { questions: CONDITIONALS_QUESTIONS, forms: CONDITIONALS_FORMS, chart: { blocks: CHART_BLOCKS.conditionals, sections: "shared", link: "chart" } },
  "missing-letters": { questions: MISSING_LETTERS_QUESTIONS, forms: MISSING_LETTERS_FORMS, chart: { blocks: CHART_BLOCKS.missingLetters, sections: "shared", link: "chart" } },
};

/** Every quiz's metadata joined with its bank. Pages that only need metadata import `quiz-meta.ts` instead. */
export const QUIZ_CONFIG = Object.fromEntries(
  QUIZ_IDS.map((id) => [id, { ...QUIZ_META[id], ...QUIZ_BANKS[id] }]),
) as Record<QuizId, QuizConfigEntry>;

/** The quiz's group keys, in the order its filter and chart list them. */
export const groupKeys = (quizId: QuizId): string[] => Object.keys(QUIZ_CONFIG[quizId].forms);
