export type QuizTense = "present" | "preterite" | "imperfect";
export type QuizLevel = "basic" | "intermediate" | "advanced";

/** What filtering and round logic read from a question: any quiz's question fits. */
export type QuizQuestion = {
  id: number;
  group: string;
  answer: string;
  /** Other forms that are also correct, for a sentence with more than one right answer. */
  acceptedAnswers?: string[];
  tense?: QuizTense;
  level: QuizLevel;
};

export type QuizResult = {
  date: string;
  score: number;
  percent: number;
  questionIds: number[];
  answers: string[];
  missedIds: number[];
  mode?: "regular" | "review";
  tense?: QuizTense;
};

export type QuizFilters = {
  level: "all" | QuizLevel;
  verb: "all" | string;
};

const EDGE_PUNCTUATION = /^[.,;:!?¡¿\s]+|[.,;:!?¡¿\s]+$/g;

/**
 * The form two answers are compared in: Unicode NFC (so a letter plus a combining accent equals
 * the single accented letter), lower case, inner whitespace collapsed to one space, and leading
 * and trailing punctuation removed. Accents themselves are kept: "esta" is not "está".
 */
export const normalizeAnswer = (value: string) =>
  value.normalize("NFC").replace(EDGE_PUNCTUATION, "").replace(/\s+/g, " ").toLocaleLowerCase("es");

/** True when the typed or picked text matches the answer or any accepted answer of the question. */
export const isAnswerCorrect = (given: string, question: { answer: string; acceptedAnswers?: string[] }) => {
  const normalized = normalizeAnswer(given);
  return [question.answer, ...(question.acceptedAnswers ?? [])].some((accepted) => normalizeAnswer(accepted) === normalized);
};

const isNumberArray = (value: unknown): value is number[] => Array.isArray(value) && value.every((item) => typeof item === "number");

/** The stored rounds that are well formed. Anything else in a stored history (bad entries, a non-array) is dropped. */
export const validHistory = (value: unknown): QuizResult[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is QuizResult => Boolean(item) && typeof item === "object"
    && typeof (item as QuizResult).date === "string"
    && isNumberArray((item as QuizResult).questionIds)
    && isNumberArray((item as QuizResult).missedIds)
    && Array.isArray((item as QuizResult).answers)
    && typeof (item as QuizResult).score === "number"
    && typeof (item as QuizResult).percent === "number");
};

export const filterQuestions = <T extends QuizQuestion>(questions: T[], filters: QuizFilters) =>
  questions.filter((question) =>
    (filters.level === "all" || question.level === filters.level) &&
    (filters.verb === "all" || question.group === filters.verb));

export const getMissedIds = (items: QuizResult[]) => {
  const latest = new Map<number, boolean>();
  items.forEach((item) => item.questionIds.forEach((id) => latest.set(id, item.missedIds.includes(id))));
  return [...latest].filter(([, missed]) => missed).map(([id]) => id);
};

export const scoreRound = <T extends QuizQuestion>(round: T[], answers: string[]) => {
  const missedIds = round.filter((question, index) => !isAnswerCorrect(answers[index] ?? "", question)).map((question) => question.id);
  const score = round.length - missedIds.length;
  return { missedIds, score, percent: round.length ? Math.round((score / round.length) * 100) : 0 };
};

export const availableQuestions = <T extends { id: number }>(questions: T[], history: QuizResult[], missedOnly: boolean) => {
  if (missedOnly) {
    const missed = new Set(getMissedIds(history));
    return questions.filter((question) => missed.has(question.id));
  }
  const used = new Set(history.filter((item) => item.mode !== "review").flatMap((item) => item.questionIds));
  return questions.filter((question) => !used.has(question.id));
};

/**
 * A quiz is finished only once every sentence in the full set has been answered, whatever the
 * filters. Older versions marked it finished when just the filtered sentences ran out; this spots
 * such a completion: regular rounds up to the completion date that don't cover the full set. A set
 * redone after completing has no regular rounds left from before that date, so it's left alone.
 *
 * `bankIds` is the set of sentence ids the quiz had when it was finished (decision 0020). Only those
 * sentences count, so a sentence added to the quiz later never undoes a completion. Without it (a
 * completion saved before the ids were recorded) every current sentence counts.
 */
export const isCompletionUnearned = <T extends { id: number }>(questions: T[], history: QuizResult[], completedAt: string, bankIds?: number[]) => {
  const before = history.filter((item) => item.mode !== "review" && item.date <= completedAt);
  if (!before.length) return false;
  const answered = new Set(before.flatMap((item) => item.questionIds));
  const counted = bankIds ? new Set(bankIds) : null;
  return questions.some((question) => (!counted || counted.has(question.id)) && !answered.has(question.id));
};

/** Drops the finished regular-mode rounds so every sentence becomes available again, for an early voluntary redo. Review-mode (missed-practice) history is kept. */
export const clearRegularHistory = (history: QuizResult[]) => history.filter((item) => item.mode === "review");

export const restartSelectedHistory = (history: QuizResult[], selectedIds: Set<number>) => history.flatMap((result) => {
  if (result.mode === "review") return [result];
  const keptIndexes = result.questionIds.map((id, index) => ({ id, index })).filter(({ id }) => !selectedIds.has(id));
  if (!keptIndexes.length) return [];
  const questionIds = keptIndexes.map(({ id }) => id);
  const answers = keptIndexes.map(({ index }) => result.answers[index] ?? "");
  const missedIds = result.missedIds.filter((id) => questionIds.includes(id));
  const score = questionIds.length - missedIds.length;
  return [{ ...result, questionIds, answers, missedIds, score, percent: Math.round((score / questionIds.length) * 100) }];
});

export const ruleForTense = () => {
  return { title: "The verb agrees with the thing, not the person.", body: "One thing, a clause, or an activity uses the singular. Several things use the plural, even when the subject follows the verb.", singular: "Me gusta viajar.", plural: "Me gustan los viajes." };
};

/** The sentence around the blank, ready to render: spaces only where the text
 * needs them (none after ¿ or before a comma) and the answer capitalized when
 * the blank opens a sentence. */
export const sentenceParts = (question: { before: string; answer: string; after: string; inWord?: boolean }) => {
  // A blank inside a word keeps its text exactly as written: no spaces are added around the answer.
  if (question.inWord) return { before: question.before, answer: question.answer, after: question.after };
  const before = question.before.trim();
  const after = question.after.trim();
  const opensSentence = !before || /[.?!¿¡]$/.test(before);
  return {
    before: before && !/[¿¡«(]$/.test(before) ? `${before} ` : before,
    answer: opensSentence ? question.answer.charAt(0).toLocaleUpperCase("es") + question.answer.slice(1) : question.answer,
    after: after && !/^[,.;:?!»)]/.test(after) ? ` ${after}` : after,
  };
};
