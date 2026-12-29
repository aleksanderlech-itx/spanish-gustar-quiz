"use client";

import QuizPage from "../quiz-page";
import { QuizBankProvider } from "../quiz-bank-context";
import { BANK } from "../quiz-banks/present-perfect";

/** This quiz's page with its own question bank: the only bank this route downloads (issue #145). */
export default function QuizWithBank() {
  return (
    <QuizBankProvider quizId="present-perfect" bank={BANK}>
      <QuizPage quizId="present-perfect" />
    </QuizBankProvider>
  );
}
