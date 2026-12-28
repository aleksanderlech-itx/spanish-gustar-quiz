import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";

// A browser stand-in with a URL, localStorage and sessionStorage, so the real modules run unchanged.
const makeStore = (initial = {}) => {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    key: (index) => [...map.keys()][index] ?? null,
    get length() {
      return map.size;
    },
  };
};

const install = ({ search = "", local = {}, session = {} } = {}) => {
  const localStorage = makeStore(local);
  const sessionStorage = makeStore(session);
  globalThis.window = { location: { search }, localStorage, sessionStorage };
  return { localStorage, sessionStorage };
};

const storage = await import("../app/storage.ts");
const { recordActivityToday } = await import("../app/streak.ts");
const { recordMistakes, readNotebookEntries } = await import("../app/notebook.ts");
const { markQuizCompleted, readQuizCompletion } = await import("../app/quiz-completion.ts");
const { readTopicSettings, writeTopicSettings } = await import("../app/topic-settings.ts");
const { updateStoredProgress } = await import("../app/stored-progress.ts");
const board = await import("../app/board-state.ts");
const { ACTIVITY_REGISTRY } = await import("../app/activity-registry.ts");
const { BACKUP_KEYS } = await import("../app/stored-data.ts");

const { TEST_KEY_PREFIX, TEST_MODE_FLAG_KEY } = storage;

const snapshot = (store, wantTest) =>
  Object.fromEntries([...store.map.entries()].filter(([key]) => key.startsWith(TEST_KEY_PREFIX) === wantTest));

/** One full session: a round saved, the streak and completion recorded, a mistake noted, settings changed. */
const runSession = () => {
  updateStoredProgress("gustar-quiz-progress-v1", () => [], (current) => [...current, { date: "2026-10-16T08:00:00.000Z", score: 4, percent: 80, questionIds: [1, 2, 3, 4, 5], answers: [], missedIds: [5], mode: "regular" }]);
  recordActivityToday("gustar", new Date("2026-10-16T08:00:00"));
  recordMistakes("ser-estar", [{ question: { id: 2001, group: "ser / estar", tense: "present" }, answer: "está" }]);
  markQuizCompleted("gustar", new Date("2026-10-16T08:00:00"));
  writeTopicSettings("gustar", { roundLength: 10, mode: "choose" });
};

const REAL_SEED = {
  "gustar-quiz-progress-v1": JSON.stringify([{ date: "2026-10-01T08:00:00.000Z", score: 5, percent: 100, questionIds: [9], answers: [], missedIds: [], mode: "regular" }]),
  "spanish-quiz-notebook-v1": JSON.stringify({ Imperfect: { rule: "Imperfect", count: 2, lastMissedAt: "2026-10-02T08:00:00.000Z" } }),
  "spanish-flashcards-leitner-v2": JSON.stringify({ ser: { box: 2, attempts: 1, correct: 1, updatedAt: "2026-10-03T08:00:00.000Z", nextReviewAt: "2026-10-04T08:00:00.000Z" } }),
  "spanish-flashcards-round-size-v1": "10",
  "spanish-quiz-theme": "dark",
};

test("normal mode writes only real keys and never a test key", () => {
  const { localStorage } = install();
  runSession();
  assert.ok(localStorage.map.size > 0);
  assert.deepEqual(snapshot(localStorage, true), {});
});

test("a full test session leaves every real key byte for byte unchanged", () => {
  const { localStorage } = install({ search: "?test=1", local: REAL_SEED });
  const before = snapshot(localStorage, false);
  runSession();
  assert.deepEqual(snapshot(localStorage, false), before);
  assert.ok(Object.keys(snapshot(localStorage, true)).length > 0, "the session wrote into the test namespace");
});

test("a present perfect test session leaves every real key unchanged and writes only test keys", () => {
  const realSeed = {
    ...REAL_SEED,
    "present-perfect-quiz-progress-v1": JSON.stringify([{ date: "2026-10-30T08:00:00.000Z", score: 3, percent: 60, questionIds: [8001, 8002, 8003, 8004, 8005], answers: [], missedIds: [8004, 8005], mode: "regular" }]),
  };
  const { localStorage } = install({ search: "?test=1", local: realSeed });
  const before = snapshot(localStorage, false);
  updateStoredProgress("present-perfect-quiz-progress-v1", () => [], (current) => [...current, { date: "2026-11-01T08:00:00.000Z", score: 5, percent: 100, questionIds: [8066, 8111, 8131, 8036, 8001], answers: [], missedIds: [], mode: "regular" }]);
  recordActivityToday("present-perfect", new Date("2026-11-01T08:00:00"));
  recordMistakes("present-perfect", [{ question: { id: 8111, group: "haber not tener", tense: "present" }, answer: "tengo dormido" }]);
  markQuizCompleted("present-perfect", new Date("2026-11-01T08:00:00"));
  writeTopicSettings("present-perfect", { roundLength: 5, mode: "choose" });
  assert.deepEqual(snapshot(localStorage, false), before);
  assert.ok(snapshot(localStorage, true)[`${TEST_KEY_PREFIX}present-perfect-quiz-progress-v1`], "the round was saved in the test namespace");
});

test("a present continuous test session leaves every real key unchanged and writes only test keys", () => {
  const realSeed = {
    ...REAL_SEED,
    "present-continuous-quiz-progress-v1": JSON.stringify([{ date: "2026-11-06T08:00:00.000Z", score: 3, percent: 60, questionIds: [9001, 9002, 9003, 9004, 9005], answers: [], missedIds: [9004, 9005], mode: "regular" }]),
  };
  const { localStorage } = install({ search: "?test=1", local: realSeed });
  const before = snapshot(localStorage, false);
  updateStoredProgress("present-continuous-quiz-progress-v1", () => [], (current) => [...current, { date: "2026-11-07T08:00:00.000Z", score: 5, percent: 100, questionIds: [9031, 9061, 9091, 9121, 9001], answers: [], missedIds: [], mode: "regular" }]);
  recordActivityToday("present-continuous", new Date("2026-11-07T08:00:00"));
  recordMistakes("present-continuous", [{ question: { id: 9061, group: "irregular gerund", tense: "present" }, answer: "estoy leiendo" }]);
  markQuizCompleted("present-continuous", new Date("2026-11-07T08:00:00"));
  writeTopicSettings("present-continuous", { roundLength: 5, mode: "choose" });
  assert.deepEqual(snapshot(localStorage, false), before);
  assert.ok(snapshot(localStorage, true)[`${TEST_KEY_PREFIX}present-continuous-quiz-progress-v1`], "the round was saved in the test namespace");
});

test("a conditionals test session leaves every real key unchanged and writes only test keys", () => {
  const realSeed = {
    ...REAL_SEED,
    "conditionals-quiz-progress-v1": JSON.stringify([{ date: "2026-11-27T08:00:00.000Z", score: 4, percent: 80, questionIds: [11001, 11026, 11056, 11076, 11101], answers: [], missedIds: [11076], mode: "regular" }]),
  };
  const { localStorage } = install({ search: "?test=1", local: realSeed });
  const before = snapshot(localStorage, false);
  assert.equal(readTopicSettings("conditionals").mode, "choose", "test mode starts in choice mode");
  updateStoredProgress("conditionals-quiz-progress-v1", () => [], (current) => [...current, { date: "2026-11-28T08:00:00.000Z", score: 5, percent: 100, questionIds: [11002, 11027, 11057, 11077, 11131], answers: [], missedIds: [], mode: "regular" }]);
  recordActivityToday("conditionals", new Date("2026-11-28T08:00:00"));
  recordMistakes("conditionals", [{ question: { id: 11026, group: "imperfect-subjunctive" }, answer: "tendría" }]);
  markQuizCompleted("conditionals", new Date("2026-11-28T08:00:00"));
  writeTopicSettings("conditionals", { roundLength: 5, mode: "choose" });
  assert.deepEqual(snapshot(localStorage, false), before);
  assert.ok(snapshot(localStorage, true)[`${TEST_KEY_PREFIX}conditionals-quiz-progress-v1`], "the round was saved in the test namespace");
});

test("conditionals choice mode offers the answer the test hint highlights, plus one different wrong option", async () => {
  const { QUIZ_CONFIG } = await import("../app/quiz-config.ts");
  // Choice mode offers the answer plus the sentence's distractors (app/answer-choices.ts), and
  // round-question.tsx highlights the option equal to question.answer only in test mode.
  for (const question of QUIZ_CONFIG.conditionals.questions) {
    assert.equal(question.distractors.length, 1, `#${question.id}: two options`);
    assert.notEqual(question.distractors[0], question.answer, `#${question.id}: the highlighted answer is offered once`);
  }
});

test("a missing letters test session leaves every real key unchanged and writes only test keys", () => {
  const realSeed = {
    ...REAL_SEED,
    "missing-letters-quiz-progress-v1": JSON.stringify([{ date: "2026-12-27T08:00:00.000Z", score: 4, percent: 80, questionIds: [12001, 12025, 12047, 12067, 12087], answers: [], missedIds: [12047], mode: "regular" }]),
  };
  const { localStorage } = install({ search: "?test=1", local: realSeed });
  const before = snapshot(localStorage, false);
  assert.equal(readTopicSettings("missing-letters").mode, "choose", "test mode starts in choice mode");
  updateStoredProgress("missing-letters-quiz-progress-v1", () => [], (current) => [...current, { date: "2026-12-28T08:00:00.000Z", score: 5, percent: 100, questionIds: [12002, 12026, 12048, 12068, 12088], answers: [], missedIds: [], mode: "regular" }]);
  recordActivityToday("missing-letters", new Date("2026-12-28T08:00:00"));
  recordMistakes("missing-letters", [{ question: { id: 12047, group: "g-j" }, answer: "j" }]);
  markQuizCompleted("missing-letters", new Date("2026-12-28T08:00:00"));
  writeTopicSettings("missing-letters", { roundLength: 5, mode: "choose" });
  assert.deepEqual(snapshot(localStorage, false), before);
  assert.ok(snapshot(localStorage, true)[`${TEST_KEY_PREFIX}missing-letters-quiz-progress-v1`], "the round was saved in the test namespace");
});

test("missing letters choice mode offers the answer the test hint highlights, plus one different wrong option", async () => {
  const { QUIZ_CONFIG } = await import("../app/quiz-config.ts");
  // Choice mode offers the answer plus the sentence's distractors (app/answer-choices.ts), and
  // round-question.tsx highlights the option equal to question.answer only in test mode. Type mode
  // prefills question.answer in test mode, so a tester finishes it without a Spanish keyboard.
  for (const question of QUIZ_CONFIG["missing-letters"].questions) {
    assert.equal(question.distractors.length, 1, `#${question.id}: two options`);
    assert.notEqual(question.distractors[0], question.answer, `#${question.id}: the highlighted answer is offered once`);
  }
});

test("a Board test session (starter Board, Selection, Finished, Suggestion, Shelf add) leaves every real key unchanged", () => {
  const realSeed = { ...REAL_SEED, "spanish-quiz-board-v1": JSON.stringify({ onBoard: ["gustar", "flashcards"], known: ["gustar"], suggestion: null }) };
  const { localStorage } = install({ search: "?test=1", local: realSeed });
  const before = snapshot(localStorage, false);
  assert.equal(board.hasChosenBoard(), false, "a test session starts as a new user");
  board.createStarterBoard();
  board.chooseBoard(["ser-estar", "por-para"]);
  markQuizCompleted("ser-estar", new Date("2026-11-07T08:00:00"));
  board.moveFinishedToShelf("ser-estar");
  board.answerSuggestion(board.newActivities(board.readBoardState()));
  board.addToBoard(["ser-estar", "gustar"]);
  board.removeFromBoard("por-para");
  assert.deepEqual(snapshot(localStorage, false), before);
  assert.ok(snapshot(localStorage, true)[`${TEST_KEY_PREFIX}spanish-quiz-board-v1`], "the Board was saved in the test namespace");
});

test("a Sentence Builder test session leaves every real key unchanged and writes only test keys", async () => {
  const { recordItemMistakes } = await import("../app/notebook.ts");
  const { writeQuizFilters } = await import("../app/quiz-filters.ts");
  const realSeed = { ...REAL_SEED, "sentence-builder-progress-v1": JSON.stringify([{ date: "2026-11-20T08:00:00.000Z", score: 4, percent: 80, questionIds: [10001, 10002, 10003, 10004, 10005], answers: [], missedIds: [10003], mode: "regular" }]) };
  const { localStorage } = install({ search: "?test=1", local: realSeed });
  const before = snapshot(localStorage, false);
  updateStoredProgress("sentence-builder-progress-v1", () => [], (current) => [...current, { date: "2026-11-23T08:00:00.000Z", score: 5, percent: 100, questionIds: [10006, 10007, 10008, 10009, 10010], answers: [], missedIds: [], mode: "regular" }]);
  recordActivityToday("sentence-builder", new Date("2026-11-23T08:00:00"));
  recordItemMistakes("sentence-builder", [{ id: 10006, rule: "Sentence Builder: questions", answer: "¿Qué huele bien tan?" }]);
  markQuizCompleted("sentence-builder", new Date("2026-11-23T08:00:00"));
  writeTopicSettings("sentence-builder", { roundLength: 10, mode: "choose" });
  writeQuizFilters("sentence-builder-filters-v1", { level: "basic", verb: "questions" });
  assert.deepEqual(snapshot(localStorage, false), before);
  assert.ok(snapshot(localStorage, true)[`${TEST_KEY_PREFIX}sentence-builder-progress-v1`], "the round was saved in the test namespace");
});

test("the Sentence Builder hint is gated on test mode and coloured only", () => {
  const round = readFileSync(new URL("../app/sentence-builder-round.tsx", import.meta.url), "utf8");
  assert.match(round, /const hint = testMode && item && !checked \? nextHintIndex\(item, placed\) : null;/);
  assert.match(round, /\$\{hint === tokenIndex \? " sb-token-test-hint" : ""\}/);
  const css = readFileSync(new URL("../app/test-mode.css", import.meta.url), "utf8");
  const rule = css.match(/\.sb-token-test-hint \{([^}]*)\}/)[1];
  assert.doesNotMatch(rule, /content:/, "colour only, no label");
});

test("a real session leaves every test key unchanged", () => {
  const testSeed = { [`${TEST_KEY_PREFIX}spanish-quiz-notebook-v1`]: JSON.stringify({ Preterite: { rule: "Preterite", count: 1, lastMissedAt: "2026-10-05T08:00:00.000Z" } }) };
  const { localStorage } = install({ local: testSeed });
  const before = snapshot(localStorage, true);
  runSession();
  assert.deepEqual(snapshot(localStorage, true), before);
});

test("test progress is its own: streak, notebook and completion start empty in test mode", () => {
  install({ search: "?test=1", local: REAL_SEED });
  assert.deepEqual(readNotebookEntries(), []);
  assert.equal(readQuizCompletion("gustar"), null);
  runSession();
  assert.equal(readNotebookEntries().length, 1);
  assert.ok(readQuizCompletion("gustar"));
});

test("reset removes only test keys, not real keys or the tab flag", () => {
  const { localStorage, sessionStorage } = install({ search: "?test=1", local: REAL_SEED });
  storage.rememberTestModeForTab();
  runSession();
  const realBefore = snapshot(localStorage, false);
  storage.clearTestData();
  assert.deepEqual(snapshot(localStorage, true), {});
  assert.deepEqual(snapshot(localStorage, false), realBefore);
  assert.equal(sessionStorage.getItem(TEST_MODE_FLAG_KEY), "1");
});

test("exit clears the tab flag and nothing else", () => {
  const { localStorage, sessionStorage } = install({ search: "?test=1", local: REAL_SEED });
  storage.rememberTestModeForTab();
  runSession();
  const testBefore = snapshot(localStorage, true);
  storage.forgetTestModeForTab();
  assert.equal(sessionStorage.getItem(TEST_MODE_FLAG_KEY), null);
  assert.deepEqual(snapshot(localStorage, true), testBefore);
});

test("a new tab without the parameter is normal mode and reads real data; the parameter resumes the test session", () => {
  const { localStorage } = install({ search: "?test=1", local: REAL_SEED });
  runSession();
  const withTest = { ...Object.fromEntries(localStorage.map) };

  // New tab: no parameter, empty sessionStorage.
  install({ search: "", local: withTest });
  assert.equal(storage.isTestMode(), false);
  assert.equal(readNotebookEntries()[0].rule, "imperfect");

  // Back with the parameter: same test session.
  install({ search: "?test=1", local: withTest });
  assert.equal(storage.isTestMode(), true);
  assert.equal(readNotebookEntries()[0].rule, "ser-estar");
});

test("within one tab, test mode survives navigation that drops the parameter", () => {
  install({ search: "?test=1" });
  assert.equal(storage.rememberTestModeForTab(), true);
  window.location.search = "";
  assert.equal(storage.isTestMode(), true);
  assert.ok(storage.storageKeyPrefix().startsWith(TEST_KEY_PREFIX));
});

test("blocked sessionStorage: the parameter alone keeps the mode, and the tab flag reports it was not kept", () => {
  install({ search: "?test=1" });
  window.sessionStorage = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
    removeItem: () => {
      throw new Error("blocked");
    },
  };
  assert.equal(storage.isTestMode(), true);
  assert.equal(storage.rememberTestModeForTab(), false);
  window.location.search = "";
  assert.equal(storage.isTestMode(), false);
});

test("test mode starts topics in choice mode; normal mode keeps typed answers; saved choices win", () => {
  install({ search: "?test=1" });
  assert.equal(readTopicSettings("gustar").mode, "choose");
  writeTopicSettings("gustar", { roundLength: 5, mode: "type" });
  assert.equal(readTopicSettings("gustar").mode, "type");

  install({});
  assert.equal(readTopicSettings("gustar").mode, "type");
});

test("every progress and settings read or write goes through the storage wrapper", () => {
  const allowed = new Set(["storage.ts", "use-theme.ts", "layout.tsx"]);
  const offenders = readdirSync(new URL("../app/", import.meta.url))
    .filter((name) => /\.(ts|tsx)$/.test(name) && !allowed.has(name))
    .filter((name) => /\b(window\.)?(localStorage|sessionStorage)\.(getItem|setItem|removeItem)\b/.test(readFileSync(new URL(`../app/${name}`, import.meta.url), "utf8")));
  assert.deepEqual(offenders, []);
});

test("highlight and prefill are gated on test mode and absent otherwise", () => {
  const round = readFileSync(new URL("../app/round-question.tsx", import.meta.url), "utf8");
  assert.match(round, /testMode && !isSubmitted && choice === question\.answer \? " round-option-test-hint" : ""/);
  assert.match(round, /setTyped\(isTestMode\(\) \? question\.answer : ""\)/);
  const flashcards = readFileSync(new URL("../app/flashcards.tsx", import.meta.url), "utf8");
  assert.match(flashcards, /data-test-hint=\{isTestMode\(\) \? "" : undefined\}/);
  const css = readFileSync(new URL("../app/test-mode.css", import.meta.url), "utf8");
  assert.match(css, /\.flashcard-known\[data-test-hint\] \{/);
});

test("the indicator chip is a fixed overlay that cannot shift the layout", () => {
  const css = readFileSync(new URL("../app/test-mode.css", import.meta.url), "utf8");
  const chip = css.match(/\.test-chip \{([^}]*)\}/)[1];
  const menu = css.match(/\.test-chip-menu \{([^}]*)\}/)[1];
  assert.match(chip, /position: fixed;/);
  assert.match(menu, /position: fixed;/);
  assert.match(chip, /left: 50%;/);
  assert.match(chip, /border-radius: calc\(var\(--radius\) \/ 2\);/);
  assert.doesNotMatch(chip, /\b(width|height|padding|margin)[^;]*(%|vw|vh)/);
  const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /<TestMode \/>/);
  const component = readFileSync(new URL("../app/test-mode.tsx", import.meta.url), "utf8");
  assert.match(component, /if \(!active\) return null;/);
});

test("analytics scripts are not loaded in test sessions", () => {
  const scripts = readFileSync(new URL("../app/analytics-scripts.tsx", import.meta.url), "utf8");
  // Test sessions return before any consent check (decision 0012), so nothing loads either way.
  assert.match(scripts, /if \(isTestMode\(\)\) return;/);
  assert.match(scripts, /if \(!enabled\) return null;/);
  const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /\{isProduction && <AnalyticsScripts /);
});

// Rounds of every activity except Flashcards are stored in the quiz history shape.
const ROUND_ACTIVITIES = ACTIVITY_REGISTRY.filter((entry) => entry.activityType !== "flashcards");

test("every activity with rounds keeps its test progress apart from its real progress", () => {
  assert.ok(ROUND_ACTIVITIES.length > 0);
  ROUND_ACTIVITIES.forEach(({ id, storageKey: key }) => {
    const real = JSON.stringify([{ date: "2026-10-01T08:00:00.000Z", score: 5, percent: 100, questionIds: [1], answers: [], missedIds: [], mode: "regular" }]);
    const { localStorage } = install({ search: "?test=1", local: { [key]: real } });
    updateStoredProgress(key, () => [], (current) => [...current, { date: "2026-10-16T08:00:00.000Z", score: 4, percent: 80, questionIds: [2], answers: [], missedIds: [2], mode: "regular" }]);
    assert.equal(localStorage.getItem(key), real, `${id}: real key unchanged`);
    assert.ok(localStorage.getItem(TEST_KEY_PREFIX + key), `${id}: test key written`);
    storage.clearTestData();
    assert.equal(localStorage.getItem(TEST_KEY_PREFIX + key), null, `${id}: reset clears test key`);
    assert.equal(localStorage.getItem(key), real, `${id}: reset keeps real key`);
  });
});

test("backup and reset cover the progress key of every registered activity", () => {
  const backupKeys = new Set(BACKUP_KEYS.map((spec) => spec.key));
  ACTIVITY_REGISTRY.forEach(({ id, storageKey }) => {
    assert.ok(backupKeys.has(storageKey), `${id}: ${storageKey} is in BACKUP_KEYS`);
  });
});
