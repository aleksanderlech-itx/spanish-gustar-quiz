import { REFLEXIVE_CHART, REFLEXIVE_FORMS, REFLEXIVE_VERB_QUESTIONS } from "../reflexive-verbs-data.ts";
import { sharedTables } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";

/** reflexive-verbs: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  questions: REFLEXIVE_VERB_QUESTIONS,
  forms: REFLEXIVE_FORMS,
  chart: {
    blocks: sharedTables(REFLEXIVE_CHART),
    sections: "shared",
    link: "chart",
  },
};
