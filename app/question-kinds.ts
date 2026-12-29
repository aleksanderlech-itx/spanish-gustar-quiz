import type { GustarQuestion, Question } from "./quiz-data.ts";

/** Whether a question is a gustar-pattern one. Lives apart from the gustar bank so light modules can ask without loading it. */
export const isGustarQuestion = (question: Question): question is GustarQuestion => "objectPronoun" in question;
