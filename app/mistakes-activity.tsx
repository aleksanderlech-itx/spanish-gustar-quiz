"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QUIZ_CONFIG, quizPath, type QuizId } from "./quiz-config";
import { isAnswerCorrect, sentenceParts } from "./quiz-logic";
import { readTopicSettings, type AnswerMode } from "./topic-settings";
import { answerChoicesFor } from "./answer-choices";
import { dismissEntry, readNotebookEntries, settleRetry, ruleLabel, type NotebookEntry } from "./notebook";
import { buildRetrySession, mistakesTitle, retrySizeOptions, RETRY_SIZES, retryExplanation, ruleKeyFromParam, type RetryItem } from "./notebook-retry";
import RoundQuestion from "./round-question";
import SiteHeader from "./site-header";
import { isTestMode } from "./storage";

// The temporary mistakes activity for one quiz: shown while that quiz has notebook entries.
// Practice only. Its one write is the notebook (settleRetry, dismissEntry); it never imports or
// calls quiz history, the streak, completion or daily goal code, so nothing here counts toward them.

/** "5 sentences", "1 sentence", or "All 7 sentences" for the button that retries every entry when that count is not 5, 10 or 20. */
const sizeLabel = (size: number, available: number) =>
  `${size === available && size > 1 && !RETRY_SIZES.includes(size) ? "All " : ""}${size} ${size === 1 ? "sentence" : "sentences"}`;

const times = (n: number) => `${n} time${n === 1 ? "" : "s"}`;

const PRACTICE_NOTE = "Practice only: retries do not count toward today's goal, your streak, accuracy or due counts.";

type Phase = "overview" | "round" | "done";

export default function MistakesActivity({ quizId, initialRule = null }: { quizId: QuizId; initialRule?: string | null }) {
  const quiz = QUIZ_CONFIG[quizId];
  const title = mistakesTitle(quizId);

  const [hydrated, setHydrated] = useState(false);
  const [entries, setEntries] = useState<NotebookEntry[]>([]);
  const [rule, setRule] = useState<string | null>(() => ruleKeyFromParam(quizId, initialRule));
  /** The size of the last retry, so "Retry again" repeats it. */
  const [roundLength, setRoundLength] = useState(5);
  const [phase, setPhase] = useState<Phase>("overview");
  const [items, setItems] = useState<RetryItem[]>([]);
  const [choiceSets, setChoiceSets] = useState<Record<number, string[]>>({});
  const [mode, setMode] = useState<AnswerMode>("type");
  const [index, setIndex] = useState(0);
  /** An earlier question shown for review (#104), or null while the current one is shown. */
  const [reviewIndex, setReviewIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Array<string | null>>([]);
  const [submitted, setSubmitted] = useState<boolean[]>([]);
  /** Wrong answers the learner then corrected, by position in the session. */
  const [corrected, setCorrected] = useState<boolean[]>([]);
  const [fix, setFix] = useState("");

  const reload = () => setEntries(readNotebookEntries().filter((entry) => entry.quizId === quizId));

  useEffect(() => {
    // The notebook lives only in this device's browser storage, which isn't readable until the client mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  if (!hydrated) return <main className="loading">Preparing your mistakes…</main>;

  const rules = [...new Set(entries.map((entry) => entry.rule))];
  const activeRule = rule && rules.includes(rule) ? rule : null;
  const listed = activeRule ? entries.filter((entry) => entry.rule === activeRule) : entries;

  const sizes = retrySizeOptions(listed.length);

  const start = (length: number = roundLength) => {
    const settings = readTopicSettings(quizId);
    const session = buildRetrySession(quizId, readNotebookEntries(), quiz.questions, length, activeRule);
    if (!session.length) return;
    setRoundLength(length);
    setMode(settings.mode);
    setItems(session);
    setChoiceSets(Object.fromEntries(session.map((item) => [item.question.id, answerChoicesFor(item.question)])));
    setAnswers(Array(session.length).fill(null));
    setSubmitted(Array(session.length).fill(false));
    setCorrected(Array(session.length).fill(false));
    setFix("");
    setIndex(0);
    setReviewIndex(null);
    setPhase("round");
  };

  const dismiss = (entryId: string) => {
    dismissEntry(entryId);
    reload();
  };

  if (phase === "round" && items[index]) {
    const { question, entryId } = items[index];
    const isSubmitted = submitted[index];
    const isLast = index === items.length - 1;
    const shown = reviewIndex ?? index;
    const shownQuestion = items[shown].question;

    const commit = (answer: string) => {
      if (isSubmitted) return;
      setAnswers((current) => current.map((value, i) => (i === index ? answer : value)));
      setSubmitted((current) => current.map((value, i) => (i === index ? true : value)));
      settleRetry(entryId, isAnswerCorrect(answer, question));
      setFix(isTestMode() ? question.answer : "");
    };

    const applyFix = (value: string) => {
      if (!isAnswerCorrect(value, question)) {
        setFix("");
        return;
      }
      dismissEntry(entryId);
      setCorrected((current) => current.map((done, i) => (i === index ? true : done)));
    };

    const goNext = () => {
      setFix("");
      if (isLast) {
        reload();
        setPhase("done");
        return;
      }
      setIndex((current) => current + 1);
    };

    const skip = () => {
      if (!isSubmitted) setSubmitted((current) => current.map((value, i) => (i === index ? true : value)));
      goNext();
    };

    return (
      <RoundQuestion
        quizId={quizId}
        standalone
        question={shownQuestion}
        index={shown}
        currentIndex={index}
        stepKeys={items.map((item) => item.question.id)}
        mode={mode}
        choices={choiceSets[shownQuestion.id] ?? answerChoicesFor(shownQuestion)}
        picked={answers[shown]}
        isSubmitted={submitted[shown]}
        backHref={quizPath(quizId)}
        backLabel="Back to topic"
        eyebrow={title}
        onCommit={commit}
        onNext={goNext}
        onSkip={skip}
        onReview={(i) => setReviewIndex(i < index ? i : null)}
        feedback={(isCorrect) => {
          if (isCorrect) {
            return <p className="round-explain-body">Removed from your notebook.</p>;
          }
          const explanation = retryExplanation(quizId, shownQuestion, answers[shown] ?? "");
          return (
            <>
              {explanation.given && <p className="round-explain-body">{explanation.given}</p>}
              {explanation.rule && <p className="round-explain-body">{explanation.rule}</p>}
              {explanation.sentence && <p className="round-explain-body">{explanation.sentence}</p>}
              {shown === index && (corrected[shown] ? (
                <p className="round-explain-body">Corrected. Removed from your notebook.</p>
              ) : (
                <div className="mistakes-fix">
                  <p className="round-explain-body">Give the right answer to remove it from your notebook, or move on to keep it.</p>
                  {mode === "choose" ? (
                    <div className="mistakes-actions">
                      {(choiceSets[shownQuestion.id] ?? answerChoicesFor(shownQuestion)).map((choice) => (
                        <button type="button" key={choice} className="secondary mistakes-button" onClick={() => applyFix(choice)}>{choice}</button>
                      ))}
                    </div>
                  ) : (
                    <form className="mistakes-actions" onSubmit={(event) => { event.preventDefault(); applyFix(fix); }}>
                      <input className="round-type-input" lang="es" value={fix} onChange={(event) => setFix(event.target.value)} aria-label="Right answer" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
                      <button type="submit" className="secondary mistakes-button">Correct it</button>
                    </form>
                  )}
                </div>
              ))}
            </>
          );
        }}
      />
    );
  }

  if (phase === "done") {
    const answered = items.filter((_, i) => answers[i] !== null).length;
    const correct = items.filter((item, i) => answers[i] !== null && isAnswerCorrect(answers[i] as string, item.question)).length;
    return (
      <main className="app-shell mistakes-shell">
        <SiteHeader />
        <p className="eyebrow-clay">Retry complete</p>
        <h1 className="results-heading">{answered ? `${correct} of ${answered} correct` : "Retry skipped"}</h1>
        <p className="mistakes-note">{PRACTICE_NOTE}</p>
        <p className="mistakes-note">Corrected and correct sentences left the notebook. The rest stay until you get them right or dismiss them.</p>
        <div className="mistakes-actions">
          {entries.length > 0 && <button type="button" className="primary mistakes-button" onClick={() => start()}>Retry again</button>}
          <button type="button" className="secondary mistakes-button" onClick={() => setPhase("overview")}>Review entries</button>
          <Link className="secondary mistakes-button" href="/">Back to board</Link>
        </div>
      </main>
    );
  }

  const byId = new Map(quiz.questions.map((question) => [question.id, question]));

  return (
    <main className="app-shell mistakes-shell">
      <SiteHeader />
      <header className="mistakes-header">
        <Link className="topic-back" href="/" aria-label="Back to board"><span aria-hidden="true">←</span></Link>
        <p className="eyebrow-clay">Temporary activity</p>
        <h1>{title}</h1>
        <p className="mistakes-note">{PRACTICE_NOTE}</p>
      </header>

      {entries.length === 0 ? (
        <section className="mistakes-card">
          <p>No mistakes left in {quiz.title.replace(" Quiz", "")}. This activity disappears from the board until you miss a sentence again.</p>
          <div className="mistakes-actions">
            <Link className="primary mistakes-button" href={quizPath(quizId)}>Back to topic</Link>
            <Link className="secondary mistakes-button" href="/">Back to board</Link>
          </div>
        </section>
      ) : (
        <>
          {rules.length > 1 && (
            <div className="mistakes-chip-row" role="group" aria-label="Subtopic">
              <button type="button" className="mistakes-chip" aria-pressed={!activeRule} onClick={() => setRule(null)}>All ({entries.length})</button>
              {rules.map((key) => (
                <button type="button" key={key} className="mistakes-chip" aria-pressed={activeRule === key} onClick={() => setRule(key)}>
                  {ruleLabel(quizId, key)} ({entries.filter((entry) => entry.rule === key).length})
                </button>
              ))}
            </div>
          )}

          <ul className="mistakes-list">
            {listed.map((entry) => {
              const question = entry.questionId !== undefined ? byId.get(entry.questionId) : undefined;
              const sentence = question ? sentenceParts(question) : null;
              return (
                <li key={entry.id} className="mistakes-entry">
                  <div className="mistakes-entry-body">
                    <p className="mistakes-entry-rule">{ruleLabel(quizId, entry.rule)}</p>
                    {sentence ? (
                      <p className="mistakes-entry-sentence" lang="es">{sentence.before}<strong>{sentence.answer}</strong>{sentence.after}</p>
                    ) : (
                      <p className="mistakes-entry-sentence">Missed before the notebook kept sentences. Retries use sentences from this subtopic.</p>
                    )}
                    {entry.wrongAnswer && <p className="mistakes-entry-meta">You answered <span lang="es">{entry.wrongAnswer}</span></p>}
                    <p className="mistakes-entry-meta">
                      Missed {times(entry.missCount)} · Retried {times(entry.retryCount)}{entry.retryCount ? `, ${entry.retryCorrectCount} correct` : ""}
                    </p>
                  </div>
                  <button type="button" className="secondary mistakes-dismiss" onClick={() => dismiss(entry.id)} aria-label={`Dismiss ${ruleLabel(quizId, entry.rule)}${sentence ? `: ${question?.before} ${question?.answer} ${question?.after}` : ""}`}>
                    Dismiss
                  </button>
                </li>
              );
            })}
          </ul>

          <footer className="topic-detail-footer">
            <div className="mistakes-size" role="group" aria-label="Number of sentences to retry">
              <p className="mistakes-size-label">How many sentences?</p>
              <div className="mistakes-actions">
                {sizes.map((size) => (
                  <button type="button" key={size} className="primary mistakes-button" onClick={() => start(size)}>
                    {sizeLabel(size, listed.length)}
                  </button>
                ))}
              </div>
            </div>
          </footer>
        </>
      )}
    </main>
  );
}
