import type { ProgressActivityId } from "./activity-registry";
import { appStorage } from "./storage.ts";

const COMPLETION_KEY = "spanish-quiz-completions-v1";
const REINSTATED_KEY = "spanish-quiz-reinstated-v1";
const BANKS_KEY = "spanish-quiz-completion-banks-v1";
/** Which quizzes are finished, and (schema 1 only, folded into the Board by decision 0008) which were
 * shown on the main screen again. `app/stored-data.ts` reads the second from old backups. */
export const QUIZ_COMPLETION_STORAGE_KEYS = [COMPLETION_KEY, REINSTATED_KEY, BANKS_KEY];

type Completions = Record<string, string>;

const readCompletions = (): Completions => {
  if (typeof window === "undefined") return {};
  try {
    const raw = appStorage.getItem(COMPLETION_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    if (!parsed || typeof parsed !== "object") return {};
    const completions: Completions = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === "string") completions[id] = value;
    }
    return completions;
  } catch {
    return {};
  }
};

const writeCompletions = (completions: Completions) => {
  try {
    appStorage.setItem(COMPLETION_KEY, JSON.stringify(completions));
  } catch {
    // Storage can be unavailable (private mode, quota); the completion mark just won't persist this session.
  }
};

/** The sentence ids each finished quiz had when it was finished (decision 0020). */
type Banks = Record<string, number[]>;

const readBanks = (): Banks => {
  if (typeof window === "undefined") return {};
  try {
    const raw = appStorage.getItem(BANKS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const banks: Banks = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(value) && value.every((item) => typeof item === "number")) banks[id] = value as number[];
    }
    return banks;
  } catch {
    return {};
  }
};

const writeBanks = (banks: Banks) => {
  try {
    appStorage.setItem(BANKS_KEY, JSON.stringify(banks));
  } catch {
    // Storage unavailable; without the ids a later check treats every current sentence as part of the quiz.
  }
};

/** Remembers which sentences the finished quiz had, so one added later does not undo the completion. */
export const recordCompletionBank = (quizId: ProgressActivityId, bankIds: number[]) => {
  if (typeof window === "undefined") return;
  const banks = readBanks();
  banks[quizId] = bankIds;
  writeBanks(banks);
};

/** The sentence ids the quiz had when finished, or null for a completion saved before they were recorded. */
export const readCompletionBank = (quizId: ProgressActivityId): number[] | null => readBanks()[quizId] ?? null;

/** Marks every sentence in a quiz as done today. Overwrites any earlier completion, which pushes the repeat date out.
 * `bankIds` are the quiz's sentence ids right now. Moving it to the Shelf is the caller's job (`moveFinishedToShelf` in `app/board-state.ts`). */
export const markQuizCompleted = (quizId: ProgressActivityId, date = new Date(), bankIds?: number[]) => {
  if (typeof window === "undefined") return;
  const completions = readCompletions();
  completions[quizId] = date.toISOString();
  writeCompletions(completions);
  if (bankIds) recordCompletionBank(quizId, bankIds);
};

export const clearQuizCompletion = (quizId: ProgressActivityId) => {
  if (typeof window === "undefined") return;
  const completions = readCompletions();
  delete completions[quizId];
  writeCompletions(completions);
  const banks = readBanks();
  if (quizId in banks) {
    delete banks[quizId];
    writeBanks(banks);
  }
};

/** ISO date the quiz was last fully completed, or null if it never has been (or was reset by a redo). */
export const readQuizCompletion = (quizId: ProgressActivityId): string | null => readCompletions()[quizId] ?? null;

export const readAllCompletions = (): Completions => readCompletions();

/** A finished quiz is Repeat due one month after its completion date: first among Suggestions, marked on the Shelf. */
export const repeatDueDate = (completedAt: string): Date => {
  const due = new Date(completedAt);
  due.setMonth(due.getMonth() + 1);
  return due;
};

export const isRepeatDue = (completedAt: string, now = new Date()): boolean => now >= repeatDueDate(completedAt);
