import { SABER_CONOCER_CONJUGATIONS, SABER_CONOCER_FORMS, SABER_CONOCER_QUESTIONS } from "../saber-conocer-data.ts";
import type { ChartBlocks } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";
import { PAIRS } from "../sourced-pairs/saber-conocer.ts";

const SABER_CONOCER_VERB_LABELS = { saber: "Saber", conocer: "Conocer" } as const;

/** saber-conocer: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  pairs: PAIRS,
  questions: SABER_CONOCER_QUESTIONS,
  forms: SABER_CONOCER_FORMS,
  chart: {
    blocks: ((group) => {
      // Past-meaning questions need the preterite/imperfect pair; every other usage is present.
      // The topic-level chart (no single usage) shows all three tenses.
      const tenses = group === "past-meaning" ? (["preterite", "imperfect"] as const)
        : group ? (["present"] as const)
        : (["present", "preterite", "imperfect"] as const);
      return tenses.flatMap((tense) => (["saber", "conocer"] as const).map((verb) => ({
        tenseLabel: `${SABER_CONOCER_VERB_LABELS[verb]} · ${tense}`,
        accent: verb === "saber" ? "primary" as const : "sun" as const,
        rows: SABER_CONOCER_CONJUGATIONS.map((row) => ({ pronoun: row.subject, form: row[verb][tense] })),
      })));
    }) as ChartBlocks,
    sections: "group-or-shared",
    link: "chart",
  },
};
