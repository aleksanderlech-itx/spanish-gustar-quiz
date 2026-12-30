import { ALL_QUESTIONS, VERB_FORMS } from "../quiz-data.ts";
import type { ChartBlocks } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";
import { PAIRS } from "../sourced-pairs/gustar.ts";

/** gustar: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  pairs: PAIRS,
  questions: ALL_QUESTIONS,
  forms: VERB_FORMS,
  chart: {
    blocks: ((group, forms) => {
      const [singular, plural] = forms[group] ?? ["", ""];
      return [{ tenseLabel: "Present", accent: "primary", rows: [{ pronoun: "one thing / to do something", form: singular }, { pronoun: "several things", form: plural }] }];
    }) as ChartBlocks,
    sections: "group",
    link: "chart",
  },
};
