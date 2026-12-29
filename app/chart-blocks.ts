/**
 * The reference chart of each quiz, as data its config entry points to (issue #151). Full six-pronoun
 * paradigms only exist where they are real: gustar-pattern verbs are impersonal and ser/estar compares two
 * verbs, so those get an honest, simpler block instead of a fabricated pronoun table.
 */

export type ChartRow = { pronoun: string; form: string };
export type ChartBlock = { tenseLabel: string; accent: "primary" | "sun"; rows: ChartRow[] };
export type Forms = Record<string, [string, string]>;
export type ChartBlocks = (group: string, forms: Forms) => ChartBlock[];

export const alternate = (index: number) => (index % 2 === 0 ? "primary" as const : "sun" as const);

/** Usage groups that share one set of tables (reflexive, perfect, continuous, por vs para, conditionals). */
export const sharedTables = (tables: Array<{ title: string; rows: Array<{ label: string; form: string }> }>): ChartBlocks => () =>
  tables.map((table, index) => ({
    tenseLabel: table.title,
    accent: alternate(index),
    rows: table.rows.map((row) => ({ pronoun: row.label, form: row.form })),
  }));
