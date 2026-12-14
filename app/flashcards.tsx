"use client";

import { type MouseEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FLASHCARD_VERBS, type FlashcardDifficulty, type FlashcardVerb } from "./flashcards-data";
import { dayKey, recordActivityToday, recordFlashcardDayReviewed } from "./streak";
import { speak } from "./speak";
import { ActivityChips, SkipLink } from "./activity-chrome";
import SiteHeader from "./site-header";
import HelpButton from "./help-modal";
import SupportPrompt from "./support-prompt";
import AddToBoardOffer from "./add-to-board-offer";
import { updateStoredProgress } from "./stored-progress";
import { appStorage, isTestMode, writeJson } from "./storage";

type LeitnerBox = 1 | 2 | 3 | 4;
type CardRecord = { box: LeitnerBox; attempts: number; correct: number; updatedAt: string; nextReviewAt: string };
type LeitnerProgress = Record<string, CardRecord>;
type LegacyProgress = Record<string, { remembered?: boolean; attempts?: number; updatedAt?: string }>;

export const FLASHCARDS_DESCRIPTION = "Practise 500 Spanish verbs with spaced-repetition flashcards. The Leitner system brings back what you miss sooner and lets what you know fade to longer reviews.";

const STORAGE_KEY = "spanish-flashcards-leitner-v2";
const LEGACY_STORAGE_KEY = "spanish-flashcards-progress-v1";
const DIFFICULTY_STORAGE_KEY = "spanish-flashcards-difficulty-v1";
const ROUND_SIZE_STORAGE_KEY = "spanish-flashcards-round-size-v1";
/** The default round size. The board's daily flashcard goal follows the chosen size. */
export const ROUND_SIZE = 20;
const ROUND_SIZE_OPTIONS = [5, 10, 20];

export const readStoredRoundSize = (): number => {
  if (typeof window === "undefined") return ROUND_SIZE;
  let saved = 0;
  try {
    saved = Number(appStorage.getItem(ROUND_SIZE_STORAGE_KEY));
  } catch {
    // Storage blocked: use the default size.
  }
  return ROUND_SIZE_OPTIONS.includes(saved) ? saved : ROUND_SIZE;
};

type DifficultyFilter = FlashcardDifficulty | "all";
const DIFFICULTY_OPTIONS: { value: DifficultyFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const readStoredDifficulty = (): DifficultyFilter => {
  if (typeof window === "undefined") return "all";
  let saved: string | null = null;
  try {
    saved = appStorage.getItem(DIFFICULTY_STORAGE_KEY);
  } catch {
    // Storage blocked: show every card.
  }
  return saved === "easy" || saved === "medium" || saved === "hard" ? saved : "all";
};

const DAY = 86_400_000;
export const MAX_BOX: LeitnerBox = 4;
const REVIEW_INTERVAL_DAYS: Record<LeitnerBox, number> = { 1: 0, 2: 1, 3: 3, 4: 7 };
const BOXES: LeitnerBox[] = [1, 2, 3, 4];

const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);
const clampBox = (box: number): LeitnerBox => Math.min(MAX_BOX, Math.max(1, box)) as LeitnerBox;
const nextReviewDate = (box: LeitnerBox, from = Date.now()) => new Date(from + REVIEW_INTERVAL_DAYS[box] * DAY).toISOString();
const dueCopy = (box: LeitnerBox) => (REVIEW_INTERVAL_DAYS[box] === 0 ? "due now" : `due in ${REVIEW_INTERVAL_DAYS[box]} day${REVIEW_INTERVAL_DAYS[box] === 1 ? "" : "s"}`);

/** Where a box sits relative to the card currently on screen. */
const boxState = (box: LeitnerBox, currentBox: LeitnerBox): "current" | "next" | "mastered" | "unreached" => {
  if (box === currentBox) return "current";
  if (box === currentBox + 1) return "next";
  if (box === MAX_BOX) return "mastered";
  return "unreached";
};

const migrateLegacyProgress = (legacy: LegacyProgress): LeitnerProgress => Object.fromEntries(
  Object.entries(legacy).map(([spanish, item]) => {
    const box: LeitnerBox = item.remembered ? 2 : 1;
    const updatedAt = item.updatedAt ?? new Date().toISOString();
    return [spanish, { box, attempts: item.attempts ?? 1, correct: item.remembered ? 1 : 0, updatedAt, nextReviewAt: nextReviewDate(box, Date.parse(updatedAt)) }];
  }),
);

const readStoredProgress = (): LeitnerProgress => {
  if (typeof window === "undefined") return {};
  try {
    const saved = appStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      // Earlier versions used 5 Leitner boxes; clamp any box 5 records still in
      // storage down into the new 4-box range instead of losing that progress.
      // A record that is not an object with a numeric box is dropped.
      return Object.fromEntries(Object.entries(parsed as Record<string, LeitnerProgress[string]>)
        .filter(([, record]) => record && typeof record === "object" && typeof record.box === "number" && typeof record.nextReviewAt === "string")
        .map(([spanish, record]) => [spanish, { ...record, box: clampBox(record.box) }]));
    }
    const legacy = appStorage.getItem(LEGACY_STORAGE_KEY);
    if (!legacy) return {};
    const migrated = migrateLegacyProgress(JSON.parse(legacy) as LegacyProgress);
    writeJson(STORAGE_KEY, migrated);
    return migrated;
  } catch {
    return {};
  }
};

const selectRound = (pool: FlashcardVerb[], source: LeitnerProgress, size: number, now = Date.now()) => {
  const due = shuffle(pool.filter((card) => {
    const record = source[card.spanish];
    return record && Date.parse(record.nextReviewAt) <= now;
  })).sort((a, b) => (source[a.spanish]?.box ?? 1) - (source[b.spanish]?.box ?? 1));
  const unseen = shuffle(pool.filter((card) => !source[card.spanish]));
  return [...due, ...unseen].slice(0, size);
};

export default function Flashcards({ standalone = false }: { standalone?: boolean } = {}) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<LeitnerProgress>({});
  const [round, setRound] = useState<FlashcardVerb[]>([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("all");

  const [roundSize, setRoundSize] = useState(ROUND_SIZE);

  const pool = useMemo(
    () => (difficulty === "all" ? FLASHCARD_VERBS : FLASHCARD_VERBS.filter((card) => card.difficulty === difficulty)),
    [difficulty],
  );

  useEffect(() => {
    // Selecting a round reads localStorage and shuffles with Math.random: both
    // unavailable/non-deterministic during the server render. Resolving them as
    // useState lazy initializers (the previous approach) ran that same shuffle
    // again on the client during hydration, so the round rendered on the server
    // (empty progress, one random order) never matched the client's first render
    // (a different random order), corrupting hydration for this whole screen and
    // silently breaking the reveal tap along with it.
    const stored = readStoredProgress();
    const storedDifficulty = readStoredDifficulty();
    const storedPool = storedDifficulty === "all" ? FLASHCARD_VERBS : FLASHCARD_VERBS.filter((card) => card.difficulty === storedDifficulty);
    const storedRoundSize = readStoredRoundSize();
    const now = Date.now();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(stored);
    setDifficulty(storedDifficulty);
    setRoundSize(storedRoundSize);
    setRound(selectRound(storedPool, stored, storedRoundSize, now));
    setCurrentTime(now);
    setReady(true);
  }, []);

  const startRound = (source: LeitnerProgress, roundPool: FlashcardVerb[], size: number, now: number) => {
    setCurrentTime(now);
    setRound(selectRound(roundPool, source, size, now));
    setIndex(0);
    setRevealed(false);
  };

  const changeDifficulty = (next: DifficultyFilter) => {
    if (next === difficulty) return;
    setDifficulty(next);
    try {
      appStorage.setItem(DIFFICULTY_STORAGE_KEY, next);
    } catch {
      // Storage blocked: the choice lasts until the page closes.
    }
    const nextPool = next === "all" ? FLASHCARD_VERBS : FLASHCARD_VERBS.filter((card) => card.difficulty === next);
    startRound(progress, nextPool, roundSize, Date.now());
  };

  const changeRoundSize = (next: number) => {
    if (next === roundSize) return;
    setRoundSize(next);
    try {
      appStorage.setItem(ROUND_SIZE_STORAGE_KEY, String(next));
    } catch {
      // Storage blocked: the choice lasts until the page closes.
    }
    startRound(progress, pool, next, Date.now());
  };

  const totals = useMemo(() => {
    const boxes = BOXES.map((box) => Object.values(progress).filter((item) => item.box === box).length);
    const due = Object.values(progress).filter((item) => Date.parse(item.nextReviewAt) <= currentTime).length;
    return { studied: Object.keys(progress).length, boxes, due };
  }, [currentTime, progress]);

  const card = round[index];
  const finished = index >= round.length;
  const currentBox = card ? progress[card.spanish]?.box ?? 1 : 1;

  const recordAnswer = (remembered: boolean) => {
    if (!card || !revealed) return;
    const next = updateStoredProgress(STORAGE_KEY, readStoredProgress, (stored) => {
      const previous = stored[card.spanish];
      const box = (remembered ? Math.min(MAX_BOX, (previous?.box ?? 1) + 1) : 1) as LeitnerBox;
      const updatedAt = new Date().toISOString();
      return { ...stored, [card.spanish]: { box, attempts: (previous?.attempts ?? 0) + 1, correct: (previous?.correct ?? 0) + (remembered ? 1 : 0), updatedAt, nextReviewAt: nextReviewDate(box) } };
    }, () => setSaveFailed(true));
    setProgress(next);
    setCurrentTime(Date.now());
    recordActivityToday("flashcards");
    recordFlashcardDayReviewed(dayKey(new Date()));
    setIndex((current) => current + 1);
    setRevealed(false);
  };

  const reveal = () => setRevealed(true);
  const speakCard = (event: MouseEvent) => {
    event.stopPropagation();
    if (card) speak(card.spanish);
  };

  if (!ready) return null;

  return (
    <>
      {standalone && <SkipLink targetId="flashcard-deck" label="Skip to the deck" />}
      <main id={standalone ? "flashcard-deck" : undefined} className="flashcard-shell app-shell">
      {standalone && (
        <>
          <SiteHeader />
          <div className="flashcard-title-block">
            <p className="eyebrow-clay">Flashcard deck · Spanish</p>
            <h1 className="activity-page-title">Spanish verb flashcards</h1>
          </div>
        </>
      )}
      <header className="flashcard-top-header">
        <Link className="round-back" href="/" aria-label="Back to board"><span aria-hidden="true">←</span></Link>
        <span className="flashcard-counter">Card {finished ? round.length : index + 1} of {round.length}</span>
        <div className="flashcard-box-row" aria-label="Leitner box progress">
          {BOXES.map((box) => <span key={box} className={`flashcard-box-dot flashcard-box-dot-${boxState(box, currentBox)}`} />)}
        </div>
        <HelpButton topic="flashcards" />
      </header>

      <div className="flashcard-settings">
        <label className="flashcard-setting">
          <span>Difficulty</span>
          <select value={difficulty} onChange={(event) => changeDifficulty(event.target.value as DifficultyFilter)}>
            {DIFFICULTY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <label className="flashcard-setting">
          <span>Number of words</span>
          <select value={roundSize} onChange={(event) => changeRoundSize(Number(event.target.value))}>
            {ROUND_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      </div>

      {saveFailed && <p className="flashcard-save-note" role="status">Progress could not be saved on this device.</p>}

      {finished ? (
        <>
          <section className="completion-card flashcard-complete"><p className="eyebrow">Session complete</p><h2>{totals.studied} of 500 verbs entered into the system</h2><p>{totals.due ? `${totals.due} due card${totals.due === 1 ? " is" : "s are"} ready for another session.` : "You are caught up. Return when the next box becomes due."}</p>{totals.due > 0 && <button type="button" className="primary" onClick={() => startRound(progress, pool, roundSize, Date.now())}>Review due cards</button>}</section>
          <AddToBoardOffer activityId="flashcards" />
          <SupportPrompt />
        </>
      ) : (
        <section className="flashcard-stage" aria-live="polite">
          <div
            className={`flashcard ${revealed ? "revealed" : ""}`}
            role="button"
            tabIndex={0}
            aria-expanded={revealed}
            onClick={reveal}
            onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); reveal(); } }}
          >
            <span className="flashcard-inner">
              <span className="flashcard-face flashcard-front" aria-hidden={revealed}>
                <p className="eyebrow-clay">Tap to reveal</p>
                <div className="flashcard-term-row">
                  <strong lang="es">{card.spanish}</strong>
                  <button type="button" className="flashcard-speak" aria-label={`Listen to ${card.spanish}`} onClick={speakCard}>🔊</button>
                </div>
                <span className="flashcard-due-pill">Box {currentBox} · {dueCopy(currentBox)}</span>
              </span>
              <span className="flashcard-face flashcard-back" aria-hidden={!revealed}>
                <p className="eyebrow-clay">Spanish → English</p>
                <div className="flashcard-term-row">
                  <strong lang="es">{card.spanish}</strong>
                  <button type="button" className="flashcard-speak" aria-label={`Listen to ${card.spanish}`} onClick={speakCard}>🔊</button>
                </div>
                <div className="flashcard-reveal-divider" />
                <p className="flashcard-meaning" lang="en">{card.english}</p>
                <p className="flashcard-example" lang="es">{card.example}</p>
                <p className="flashcard-example-english" lang="en">{card.exampleEnglish}</p>
                <span className="flashcard-due-pill">Box {currentBox} · {dueCopy(currentBox)}</span>
              </span>
            </span>
          </div>

          <footer className="flashcard-footer">
            {!revealed && <button type="button" className="primary flashcard-reveal" onClick={reveal}>Reveal</button>}
            <button type="button" className="secondary flashcard-again" disabled={!revealed} onClick={() => recordAnswer(false)}><span aria-hidden="true">✖</span><span className="recall-label">Again</span></button>
            <button type="button" className="primary flashcard-known" disabled={!revealed} onClick={() => recordAnswer(true)} data-test-hint={isTestMode() ? "" : undefined}><span aria-hidden="true">✔</span><span className="recall-label">Got it</span></button>
          </footer>
        </section>
      )}

      <section className="stats leitner-stats" aria-label="Leitner box progress">
        {totals.boxes.map((count, boxIndex) => { const box = (boxIndex + 1) as LeitnerBox; const days = REVIEW_INTERVAL_DAYS[box]; return <div key={box}><span className="leitner-box-label">Box {box}</span><strong>{count}</strong><span>{days === 0 ? "Every session" : `${days} day${days === 1 ? "" : "s"}`}</span></div>; })}
      </section>
      <p className="leitner-note"><strong>How it works:</strong> Box 1 cards are reviewed immediately. Boxes 2-4 return after 1, 3 and 7 days. One wrong answer sends a card back to Box 1.</p>

      {standalone && (
        <>
          <p className="activity-lede">{FLASHCARDS_DESCRIPTION}</p>
          <ActivityChips
            chips={[
              { label: `${FLASHCARD_VERBS.length} cards`, tone: "primary" },
              { label: "Audio", tone: "neutral" },
              { label: "Spaced repetition", tone: "sage" },
            ]}
          />
        </>
      )}
      </main>
    </>
  );
}
