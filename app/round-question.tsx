"use client";

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import Link from "next/link";
import type { Question } from "./quiz-data";
import { isAnswerCorrect, sentenceParts } from "./quiz-logic";
import { DEFAULT_CHART_LABEL, groupLabel, type QuizId } from "./quiz-meta";
import { useQuizConfig } from "./quiz-bank-context";
import type { AnswerMode } from "./topic-settings";
import VerbChart from "./verb-chart";
import { SkipLink } from "./activity-chrome";
import SiteHeader from "./site-header";
import HelpButton from "./help-modal";
import { isTestMode } from "./storage";

const ACCENTS = ["á", "é", "í", "ó", "ú", "ñ"];

/** The sentence around an in-word blank, split so the letters of the word on either side of the blank can be kept together. */
const splitAroundWord = (before: string, after: string) => {
  const start = /[\p{L}]+$/u.exec(before)?.[0] ?? "";
  const end = /^[\p{L}]+/u.exec(after)?.[0] ?? "";
  return { head: before.slice(0, before.length - start.length), start, end, tail: after.slice(end.length) };
};

const LEVEL_BADGE: Record<Question["level"], string> = {
  basic: "A1",
  intermediate: "A2",
  advanced: "B1",
};

/**
 * One question of a round on screen: the sentence, the answer controls, the feedback once answered and the
 * footer. It holds no progress of its own. The parent owns the answers and decides what an answer, a skip or
 * the end of the round writes, so regular rounds and mistake retries share this view but not their storage.
 *
 * Review (#104): `index` is the question shown and `currentIndex` the one being answered. While `index` is
 * lower, the shown question is a past one, read-only, and the footer moves between past questions.
 */
export default function RoundQuestion({
  quizId,
  standalone,
  question,
  index,
  currentIndex,
  stepKeys,
  mode,
  choices,
  picked,
  isSubmitted,
  backHref,
  backLabel,
  eyebrow,
  onCommit,
  onNext,
  onSkip,
  onReview,
  feedback,
}: {
  quizId: QuizId;
  standalone: boolean;
  question: Question;
  /** The question shown: `currentIndex`, or an earlier one under review. */
  index: number;
  /** The question being answered. */
  currentIndex: number;
  /** One stable key per question in the round, for the step indicator. */
  stepKeys: Array<string | number>;
  mode: AnswerMode;
  choices: string[];
  picked: string | null;
  isSubmitted: boolean;
  backHref: string;
  backLabel: string;
  eyebrow: string;
  onCommit: (answer: string) => void;
  onNext: () => void;
  onSkip: () => void;
  /** Shows question `i`: an earlier one to review, or `currentIndex` to go back to answering. */
  onReview: (i: number) => void;
  /** The feedback body once answered; defaults to the sentence's own explanation. */
  feedback?: (isCorrect: boolean) => ReactNode;
}) {
  const quiz = useQuizConfig(quizId);
  const [typed, setTyped] = useState("");
  const [showChart, setShowChart] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const chartRef = useRef<HTMLDialogElement | null>(null);
  const total = stepKeys.length;

  const reviewing = index < currentIndex;

  useEffect(() => {
    // A fresh question starts empty, or in test mode prefilled with the correct answer so a tester who does
    // not read Spanish only has to submit. Keyed on the question being answered, so a review trip keeps
    // what was typed.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTyped(isTestMode() ? question.answer : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  useEffect(() => {
    // The question being answered has a focused input in Type mode, also on the way back from a review.
    if (mode === "type" && !reviewing && !isSubmitted) window.requestAnimationFrame(() => inputRef.current?.focus());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, currentIndex]);

  /** Once answered, the options or the input are disabled and would drop focus to the page: focus Next, so Enter advances. */
  const focusNext = () => window.requestAnimationFrame(() => nextRef.current?.focus({ preventScroll: true }));

  const showEarlier = () => { if (index > 0) onReview(index - 1); };
  const showLater = () => { if (reviewing) onReview(index + 1); };

  useEffect(() => {
    // Arrow keys move between answered questions, except while typing in the input or inside a dialog.
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, dialog") || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft") showEarlier();
      else if (event.key === "ArrowRight") showLater();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch || showChart) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // A clear horizontal swipe: right shows the earlier question, left the later one.
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx > 0) showEarlier();
    else showLater();
  };

  useEffect(() => {
    // The native modal <dialog> traps focus, closes on Escape and returns focus to the Stuck button.
    if (showChart && !chartRef.current?.open) chartRef.current?.showModal();
  }, [showChart]);

  useEffect(() => {
    // Fallback for iOS Safari, where 100dvh doesn't always react to the on-screen keyboard:
    // measure the gap between the layout and visual viewports and lift the footer above it.
    const viewport = window.visualViewport;
    if (!viewport) return;
    const updateKeyboardInset = () => {
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      document.documentElement.style.setProperty("--keyboard-inset", `${inset}px`);
    };
    updateKeyboardInset();
    viewport.addEventListener("resize", updateKeyboardInset);
    viewport.addEventListener("scroll", updateKeyboardInset);
    return () => {
      viewport.removeEventListener("resize", updateKeyboardInset);
      viewport.removeEventListener("scroll", updateKeyboardInset);
      document.documentElement.style.removeProperty("--keyboard-inset");
    };
  }, []);

  const blankPlaceholder = question.blankHint ?? (quiz.showInfinitiveBlank === false ? "?" : groupLabel(quizId, question.group));
  const sentence = sentenceParts(question);
  const blank = (
    <span className={`round-blank ${question.inWord ? "round-blank-inword " : ""}${isSubmitted ? "round-blank-filled" : ""}`}>
      {isSubmitted ? sentence.answer : mode === "type" ? (typed || blankPlaceholder) : blankPlaceholder}
    </span>
  );
  const wordSplit = splitAroundWord(sentence.before, sentence.after);
  const chartLabel = quiz.chartLabel ?? DEFAULT_CHART_LABEL;
  const isLast = index === total - 1;
  const isCorrect = picked !== null && isAnswerCorrect(picked, question);
  const wasSkipped = isSubmitted && picked === null;
  // Test mode only (readable after hydration, since this view renders once the client has mounted).
  const testMode = isTestMode();

  const commit = (choice: string) => {
    if (isSubmitted) return;
    onCommit(choice);
    focusNext();
  };

  const commitTyped = () => {
    if (isSubmitted || !typed.trim()) return;
    onCommit(typed);
    focusNext();
  };

  const insertAccent = (char: string) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? typed.length;
    const end = el?.selectionEnd ?? typed.length;
    const next = typed.slice(0, start) + char + typed.slice(end);
    setTyped(next);
    const caret = start + char.length;
    window.requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  };

  const optionState = (choice: string) => {
    if (!isSubmitted) return "unanswered";
    if (choice === question.answer) return "correct";
    if (choice === picked) return "wrong";
    return "other";
  };

  const primaryAction = reviewing ? () => onReview(currentIndex) : mode === "type" && !isSubmitted ? commitTyped : onNext;
  const primaryDisabled = reviewing ? false : mode === "type" ? (!isSubmitted && !typed.trim()) : !isSubmitted;
  const primaryLabel = reviewing
    ? `Back to question ${currentIndex + 1}`
    : mode === "type" && !isSubmitted
      ? "Check"
      : !isSubmitted
        ? "Pick an answer"
        : isLast ? "See results" : "Next question";
  const resultLabel = isCorrect ? "Correct" : wasSkipped ? `Skipped: ${question.answer}` : `Not quite: ${question.answer}`;
  // A skipped question has no answer to explain against, so it gets the sentence's own explanation.
  const customFeedback = feedback && !wasSkipped ? feedback : undefined;

  return (
    <>
      {standalone && <SkipLink targetId="round-question" label="Skip to the question" />}
      <main id={standalone ? "round-question" : undefined} className={`round-shell${reviewing ? " round-shell-reviewing" : ""}`} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {standalone && <SiteHeader />}
      <header className="round-header">
        <Link className="round-back" href={backHref} aria-label={backLabel}><span aria-hidden="true">←</span></Link>
        <div className="round-steps" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={currentIndex} aria-label="Completed questions">
          {stepKeys.map((key, i) => (
            <span key={key} className={`round-step ${i < currentIndex ? "round-step-past" : ""} ${i === currentIndex ? "round-step-current" : ""} ${reviewing && i === index ? "round-step-reviewing" : ""}`} />
          ))}
        </div>
        <span className="round-counter">{reviewing ? "Reviewing" : "Question"} {index + 1} of {total}</span>
        <HelpButton topic="round" />
      </header>

      <section className="round-question-card">
        <div className="round-question-top">
          <p className="eyebrow-clay">{eyebrow}</p>
          <span className="round-level-badge">{LEVEL_BADGE[question.level]}</span>
        </div>
        <p className="round-sentence" lang="es">
          {question.inWord ? (
            // A blank inside a word: the letters around it stay in one unbreakable piece, so the word never splits across lines.
            <>
              {wordSplit.head}<span className="round-word">{wordSplit.start}{blank}{wordSplit.end}</span>{wordSplit.tail}
            </>
          ) : (
            <>{sentence.before}{blank}{sentence.after}</>
          )}
        </p>
        <p className="round-translation" lang="en">{question.translation}</p>
      </section>

      <section className="round-answer-area">
        {!isSubmitted && (
          // Shown as an in-place overlay, not a navigation, so the in-progress round (not yet saved to history) is never lost.
          <button type="button" className="round-stuck" onClick={() => setShowChart(true)}>
            Stuck? Open the {quiz.chartLabel ? chartLabel.toLocaleLowerCase("en") : "conjugation chart"}
          </button>
        )}
        {mode === "choose" ? choices.map((choice) => {
          const state = optionState(choice);
          return (
            <button
              type="button"
              key={choice}
              className={`round-option round-option-${state}${testMode && !isSubmitted && choice === question.answer ? " round-option-test-hint" : ""}`}
              disabled={isSubmitted}
              onClick={() => commit(choice)}
            >
              {state === "correct" && "✓ "}
              {state === "wrong" && "✕ "}
              {choice}
            </button>
          );
        }) : (
          <>
            <input
              ref={inputRef}
              type="text"
              inputMode="text"
              lang="es"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className={`round-type-input ${isSubmitted ? (isCorrect ? "round-type-input-correct" : "round-type-input-wrong") : ""}`}
              value={isSubmitted ? (picked ?? "") : typed}
              disabled={isSubmitted}
              placeholder="Type the missing form"
              aria-label={`Type your answer for question ${index + 1}`}
              onChange={(event) => setTyped(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitTyped();
                }
              }}
            />
            <div className="round-accent-row" role="group" aria-label="Accented letters">
              {ACCENTS.map((char) => (
                <button type="button" key={char} className="round-accent-key" disabled={isSubmitted} onClick={() => insertAccent(char)}>
                  {char}
                </button>
              ))}
            </div>
          </>
        )}

        <p className="sr-only" role="status">
          {isSubmitted ? `${isCorrect ? "Correct." : `${wasSkipped ? "Skipped" : "Not quite"}. The answer is ${question.answer}.`}${customFeedback ? "" : ` ${question.explanation}`}` : ""}
        </p>
        {isSubmitted && (
          <div className={`round-explain ${isCorrect ? "round-explain-correct" : "round-explain-wrong"}`}>
            <span className={`round-explain-label ${isCorrect ? "round-explain-label-correct" : "round-explain-label-wrong"}`}>
              {resultLabel}
            </span>
            {customFeedback ? customFeedback(isCorrect) : <p className="round-explain-body">{question.explanation}</p>}
          </div>
        )}
      </section>

      <footer className="round-footer">
        <button type="button" className="secondary round-review-arrow" aria-label="Previous question" disabled={index === 0} onClick={showEarlier}>
          <span aria-hidden="true">‹</span>
        </button>
        {reviewing ? (
          <button type="button" className="secondary round-review-arrow" aria-label="Next question" onClick={showLater}>
            <span aria-hidden="true">›</span>
          </button>
        ) : (
          <button type="button" className="secondary round-skip" onClick={onSkip}>Skip</button>
        )}
        <button ref={nextRef} type="button" className="primary round-next" disabled={primaryDisabled} onClick={primaryAction}>
          {primaryLabel}
        </button>
      </footer>

      {showChart && (
        <dialog ref={chartRef} className="round-chart-overlay" aria-label={chartLabel} onClose={() => setShowChart(false)}>
          <VerbChart quizId={quizId} infinitive={question.group} onClose={() => chartRef.current?.close()} />
        </dialog>
      )}
      </main>
    </>
  );
}
