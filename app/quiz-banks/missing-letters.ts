import { MISSING_LETTERS_CHART, MISSING_LETTERS_FORMS, MISSING_LETTERS_QUESTIONS } from "../missing-letters-data.ts";
import { sharedTables } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";
import { PAIRS } from "../sourced-pairs/missing-letters.ts";

/** missing-letters: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  pairs: PAIRS,
  questions: MISSING_LETTERS_QUESTIONS,
  forms: MISSING_LETTERS_FORMS,
  chart: {
    blocks: sharedTables(MISSING_LETTERS_CHART),
    sections: "shared",
    link: "chart",
  },
};
