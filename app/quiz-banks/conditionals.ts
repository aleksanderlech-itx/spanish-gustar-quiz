import { CONDITIONALS_CHART, CONDITIONALS_FORMS, CONDITIONALS_QUESTIONS } from "../conditionals-data.ts";
import { sharedTables } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";
import { PAIRS } from "../sourced-pairs/conditionals.ts";

/** conditionals: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  pairs: PAIRS,
  questions: CONDITIONALS_QUESTIONS,
  forms: CONDITIONALS_FORMS,
  chart: {
    blocks: sharedTables(CONDITIONALS_CHART),
    sections: "shared",
    link: "chart",
  },
};
