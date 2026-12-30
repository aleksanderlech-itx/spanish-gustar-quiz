import { PRETERITE_IMPERFECT_CONJUGATIONS, PRETERITE_IMPERFECT_FORMS, PRETERITE_IMPERFECT_QUESTIONS, PRETERITE_IMPERFECT_REGULARITY } from "../preterite-imperfect-data.ts";
import type { ChartBlocks } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";
import { PAIRS } from "../sourced-pairs/preterite-imperfect.ts";

/** preterite-imperfect: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  pairs: PAIRS,
  questions: PRETERITE_IMPERFECT_QUESTIONS,
  forms: PRETERITE_IMPERFECT_FORMS,
  chart: {
    blocks: ((group) => {
      const conjugations = PRETERITE_IMPERFECT_CONJUGATIONS[group] ?? [];
      return [
        { tenseLabel: "Preterite", accent: "primary", rows: conjugations.map((c) => ({ pronoun: c.subject, form: c.preterite })) },
        { tenseLabel: "Imperfect", accent: "sun", rows: conjugations.map((c) => ({ pronoun: c.subject, form: c.imperfect })) },
      ];
    }) as ChartBlocks,
    sections: "group",
    link: "chart", regularity: PRETERITE_IMPERFECT_REGULARITY,
  },
};
