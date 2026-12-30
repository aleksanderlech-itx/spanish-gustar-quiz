import { PRESENT_CONTINUOUS_CHART, PRESENT_CONTINUOUS_FORMS, PRESENT_CONTINUOUS_QUESTIONS } from "../present-continuous-data.ts";
import { sharedTables } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";
import { PAIRS } from "../sourced-pairs/present-continuous.ts";

/** present-continuous: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  pairs: PAIRS,
  questions: PRESENT_CONTINUOUS_QUESTIONS,
  forms: PRESENT_CONTINUOUS_FORMS,
  chart: {
    blocks: sharedTables(PRESENT_CONTINUOUS_CHART),
    sections: "shared",
    link: "chart",
  },
};
