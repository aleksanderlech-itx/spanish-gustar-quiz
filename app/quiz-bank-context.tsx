"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { QUIZ_META, type QuizId } from "./quiz-meta.ts";
import type { QuizBank, QuizConfigEntry } from "./quiz-bank.ts";

const QuizBankContext = createContext<{ quizId: QuizId; bank: QuizBank } | null>(null);

/**
 * Hands a quiz page its own question bank. Each quiz route imports only its bank module and wraps the page in
 * this provider, so a quiz page downloads one bank instead of all of them (issue #145).
 */
export function QuizBankProvider({ quizId, bank, children }: { quizId: QuizId; bank: QuizBank; children: ReactNode }) {
  const value = useMemo(() => ({ quizId, bank }), [quizId, bank]);
  return <QuizBankContext.Provider value={value}>{children}</QuizBankContext.Provider>;
}

/** The quiz's metadata joined with its bank, for components rendered inside that quiz's page. */
export const useQuizConfig = (quizId: QuizId): QuizConfigEntry => {
  const provided = useContext(QuizBankContext);
  const bank = provided?.quizId === quizId ? provided.bank : null;
  const config = useMemo(() => (bank ? { ...QUIZ_META[quizId], ...bank } : null), [quizId, bank]);
  if (!config) throw new Error(`The ${quizId} question bank is not provided: render this inside the quiz's own page.`);
  return config;
};
