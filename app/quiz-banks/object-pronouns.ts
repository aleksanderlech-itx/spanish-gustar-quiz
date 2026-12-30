import { OBJECT_PRONOUN_CHART, OBJECT_PRONOUN_FORMS, OBJECT_PRONOUN_QUESTIONS, type ObjectPronounType } from "../object-pronouns-data.ts";
import type { ChartBlocks } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";
import { PAIRS } from "../sourced-pairs/object-pronouns.ts";

/** object-pronouns: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  pairs: PAIRS,
  questions: OBJECT_PRONOUN_QUESTIONS,
  forms: OBJECT_PRONOUN_FORMS,
  chart: {
    blocks: ((group) => {
      const rows = OBJECT_PRONOUN_CHART[group as ObjectPronounType] ?? [];
      return [{ tenseLabel: "Pronouns", accent: "primary", rows: rows.map((row) => ({ pronoun: row.label, form: row.form })) }];
    }) as ChartBlocks,
    sections: "group",
    link: "chart",
  },
};
