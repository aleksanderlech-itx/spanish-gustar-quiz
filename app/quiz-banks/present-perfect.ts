import { PRESENT_PERFECT_CHART, PRESENT_PERFECT_FORMS, PRESENT_PERFECT_QUESTIONS } from "../present-perfect-data.ts";
import { sharedTables } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";
import { PAIRS } from "../sourced-pairs/present-perfect.ts";

/** present-perfect: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  pairs: PAIRS,
  questions: PRESENT_PERFECT_QUESTIONS,
  forms: PRESENT_PERFECT_FORMS,
  chart: {
    blocks: sharedTables(PRESENT_PERFECT_CHART),
    sections: "shared",
    link: "chart",
  },
};
