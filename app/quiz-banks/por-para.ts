import { POR_PARA_CHART, POR_PARA_FORMS, POR_PARA_QUESTIONS } from "../por-para-data.ts";
import { sharedTables } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";
import { PAIRS } from "../sourced-pairs/por-para.ts";

/** por-para: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  pairs: PAIRS,
  questions: POR_PARA_QUESTIONS,
  forms: POR_PARA_FORMS,
  chart: {
    // Por and para don't conjugate: one example sentence per usage instead of a table.
    blocks: sharedTables(POR_PARA_CHART),
    sections: "shared",
    link: "explainer",
  },
};
