import { SER_ESTAR_FORMS, SER_ESTAR_QUESTIONS } from "../ser-estar-data.ts";
import type { ChartBlocks } from "../chart-blocks.ts";
import type { QuizBank } from "../quiz-bank.ts";
import { PAIRS } from "../sourced-pairs/ser-estar.ts";

/** ser-estar: its question bank, forms table and reference chart. Only this quiz's page loads this file. */
export const BANK: QuizBank = {
  pairs: PAIRS,
  questions: SER_ESTAR_QUESTIONS,
  forms: SER_ESTAR_FORMS,
  chart: {
    blocks: ((group, forms) => {
      const [ser, estar] = forms[group] ?? ["ser", "estar"];
      return [{ tenseLabel: "Present", accent: "primary", rows: [{ pronoun: "ser", form: ser }, { pronoun: "estar", form: estar }] }];
    }) as ChartBlocks,
    sections: "group",
    link: "chart",
  },
};
