import type { QuizMetaEntry } from "./quiz-meta.ts";
import type { ChartBlocks } from "./chart-blocks.ts";
import type { Question } from "./quiz-data";
import type { SourcedPair } from "./sourced-pair.ts";

/**
 * A quiz's reference chart (issue #151). `sections`: "shared" is one section for the whole topic; "group" is
 * the asked group's section, or one per group; "group-or-shared" is the asked group's section, or one shared
 * section. `link`: where the topic page's chart link goes, the chart page or the topic's own explainer.
 */
export type ChartSpec = {
  blocks: ChartBlocks;
  sections: "shared" | "group" | "group-or-shared";
  link: "chart" | "explainer";
  /** Verified regular/irregular labels, shown as a badge on a single verb's chart. */
  regularity?: Record<string, string>;
};

/** The heavy part of a quiz: its question bank, forms table and reference chart. One module per quiz in `quiz-banks/`. */
export type QuizBank = {
  questions: Question[];
  /** The quiz's sourced sentence pairs by question id (app/sourced-pairs/): its example sentences come from here. */
  pairs: Record<number, SourcedPair>;
  forms: Record<string, [string, string]>;
  chart: ChartSpec;
};

/** The group keys of a quiz's forms table, in the order its filter and chart list them. */
export const groupKeysOf = (forms: QuizBank["forms"]): string[] => Object.keys(forms);

/** A quiz's metadata joined with its bank: what a quiz page works with. */
export type QuizConfigEntry = QuizMetaEntry & QuizBank;
