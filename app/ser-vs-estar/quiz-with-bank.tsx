"use client";

import QuizPage from "../quiz-page";
import { QuizBankProvider } from "../quiz-bank-context";
import { BANK } from "../quiz-banks/ser-estar";

/** This quiz's page with its own question bank: the only bank this route downloads (issue #145). */
export default function QuizWithBank() {
  return (
    <QuizBankProvider quizId="ser-estar" bank={BANK}>
      <QuizPage quizId="ser-estar" />
    </QuizBankProvider>
  );
}
