import assert from "node:assert/strict";
import test from "node:test";

// A minimal localStorage stand-in for Node, since streak.ts is a plain browser
// module (no DOM test runner here).
const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  },
};

const { ACTIVITY_REGISTRY } = await import("../app/activity-registry.ts");
const { ACTIVITY_IDS, currentStreak, dayKey, weekBars, recordFlashcardDayReviewed, readFlashcardDaysReviewed, recordActivityToday, readStreakSummary, STREAK_COUNTER_KEY, STREAK_STORAGE_KEYS } = await import("../app/streak.ts");
const { QUIZ_COMPLETION_STORAGE_KEYS } = await import("../app/quiz-completion.ts");

const daysAgo = (today, count) => {
  const date = new Date(today);
  date.setDate(date.getDate() - count);
  return dayKey(date);
};

const fullDay = () => new Set(ACTIVITY_IDS);

// An existing user's Board with every Activity on it, as the schema 2 upgrade gives them (decision 0008).
const BOARD_KEY = "spanish-quiz-board-v1";
const boardOf = (ids) => JSON.stringify({ onBoard: ids, known: ACTIVITY_IDS, suggestion: null });
const everythingOnBoard = () => store.set(BOARD_KEY, boardOf(ACTIVITY_IDS));
everythingOnBoard();

test("currentStreak counts consecutive fully-completed days ending today", () => {
  const today = new Date("2026-08-25T12:00:00");
  const records = new Map([
    [daysAgo(today, 0), fullDay()],
    [daysAgo(today, 1), fullDay()],
    [daysAgo(today, 2), fullDay()],
  ]);
  assert.equal(currentStreak(records, today), 3);
});

test("currentStreak still counts yesterday's streak when today is not fully done yet", () => {
  const today = new Date("2026-08-25T08:00:00");
  const records = new Map([
    [daysAgo(today, 1), fullDay()],
    [daysAgo(today, 2), fullDay()],
  ]);
  assert.equal(currentStreak(records, today), 2);
});

test("currentStreak resets to zero after a gap", () => {
  const today = new Date("2026-08-25T12:00:00");
  const records = new Map([
    [daysAgo(today, 0), fullDay()],
    [daysAgo(today, 3), fullDay()],
  ]);
  assert.equal(currentStreak(records, today), 1);
});

test("a day with only some activities done does not count toward the streak", () => {
  const today = new Date("2026-08-25T12:00:00");
  const records = new Map([
    [daysAgo(today, 0), fullDay()],
    [daysAgo(today, 1), new Set(["gustar"])],
  ]);
  assert.equal(currentStreak(records, today), 1);
});

test("weekBars marks today distinctly and only marks fully-completed past days done", () => {
  // Tuesday.
  const today = new Date("2026-08-25T12:00:00");
  const records = new Map([[daysAgo(today, 1), fullDay()]]); // Monday: every activity done
  const week = weekBars(records, today);
  assert.equal(week.length, 7);
  assert.deepEqual(week.map((day) => day.letter), ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"]);
  assert.equal(week[0].status, "done"); // Monday
  assert.equal(week[1].status, "today"); // Tuesday
  assert.ok(week.slice(2).every((day) => day.status === "future"));
});

test("weekBars reports partial completion counts for today", () => {
  const today = new Date("2026-08-25T12:00:00");
  const records = new Map([[dayKey(today), new Set(["gustar", "flashcards"])]]);
  const week = weekBars(records, today);
  const todayBar = week.find((day) => day.status === "today");
  assert.equal(todayBar.doneCount, 2);
  const liveThen = ACTIVITY_REGISTRY.filter((entry) => !entry.introducedOn || entry.introducedOn <= dayKey(today));
  assert.equal(todayBar.total, liveThen.length);
});

test("weekBars doesn't count a practised Shelf activity toward today's bar", () => {
  const today = new Date("2026-08-25T12:00:00");
  const shelved = ACTIVITY_IDS.find((id) => id !== "flashcards");
  store.set(BOARD_KEY, boardOf(ACTIVITY_IDS.filter((id) => id !== shelved)));
  // Practising an Activity on the Shelf must not fill the bar.
  const done = ACTIVITY_IDS.filter((id) => id !== "flashcards");
  const records = new Map([[dayKey(today), new Set(done)]]);
  const todayBar = weekBars(records, today, {}).find((day) => day.status === "today");
  assert.ok(todayBar.doneCount < todayBar.total);
  assert.equal(todayBar.doneCount, todayBar.total - 1); // only flashcards is still missing
  everythingOnBoard();
});

test("a newly introduced activity is not required on days before it went live", () => {
  const added = ACTIVITY_REGISTRY.find((entry) => entry.introducedOn);
  assert.ok(added, "expected at least one activity with an introducedOn date");
  const launch = new Date(`${added.introducedOn}T08:00:00`);
  const before = (count) => daysAgo(launch, count);
  const withoutAdded = () => new Set(ACTIVITY_IDS.filter((id) => id !== added.id));
  // Nine full days before the launch, done with every activity that existed then.
  const records = new Map(Array.from({ length: 9 }, (_, i) => [before(i + 1), withoutAdded()]));
  for (const [, set] of records) {
    for (const entry of ACTIVITY_REGISTRY) if (entry.introducedOn && entry.introducedOn > added.introducedOn) set.delete(entry.id);
  }
  assert.equal(currentStreak(records, launch, {}), 9);
  // On launch day it is required: a day done without it does not extend the streak.
  records.set(dayKey(launch), withoutAdded());
  assert.equal(currentStreak(records, launch, {}), 9);
  records.get(dayKey(launch)).add(added.id);
  assert.equal(currentStreak(records, launch, {}), 10);
});

test("recordFlashcardDayReviewed/readFlashcardDaysReviewed keep every distinct day, not just the most recent", () => {
  store.clear();
  recordFlashcardDayReviewed("2026-09-11");
  recordFlashcardDayReviewed("2026-09-12");
  recordFlashcardDayReviewed("2026-09-12"); // Re-reviewing a card the same day must not duplicate the entry.
  recordFlashcardDayReviewed("2026-09-13");
  assert.deepEqual(readFlashcardDaysReviewed(), ["2026-09-11", "2026-09-12", "2026-09-13"]);
});

// --- Stored counter: +1 per completed calendar day, reset once a whole calendar day is missed ---

const LEDGER_KEY = "spanish-quiz-streak-v2";
const at = (iso) => new Date(iso);
const hoursAfter = (date, hours) => new Date(date.getTime() + hours * 3600 * 1000);
const requiredOn = (date) => ACTIVITY_REGISTRY
  .filter((entry) => !entry.introducedOn || entry.introducedOn <= dayKey(date))
  .map((entry) => entry.id);
/** Finishes a round in every activity required that day; the last one completes the day at `date`. */
const completeDay = (date) => requiredOn(date).forEach((id) => recordActivityToday(id, date));
const freshStart = (count, lastCompletedAt) => {
  store.clear();
  everythingOnBoard();
  store.set(STREAK_COUNTER_KEY, JSON.stringify({ count, lastCompletedDay: dayKey(lastCompletedAt) }));
};

test("completing the next calendar day adds one", () => {
  const monday = at("2026-10-05T22:00:00");
  freshStart(4, monday);
  completeDay(hoursAfter(monday, 20));
  assert.equal(readStreakSummary(hoursAfter(monday, 20)).streak, 5);
});

test("completing the next calendar day more than 24h later still adds one", () => {
  // The case that broke a 15+ day streak: Monday done at 06:46, Tuesday at 07:06.
  const monday = at("2026-10-05T06:46:10");
  freshStart(15, monday);
  const tuesday = at("2026-10-06T07:06:17");
  completeDay(tuesday);
  assert.equal(readStreakSummary(tuesday).streak, 16);
  assert.equal(readStreakSummary(at("2026-10-07T23:59:00")).streak, 16); // Wednesday not done yet: still alive
});

test("the counter shows 0 once a whole calendar day is missed, and a later round stores 0", () => {
  const monday = at("2026-10-05T08:00:00");
  freshStart(4, monday);
  recordActivityToday(requiredOn(monday)[0], at("2026-10-06T23:00:00")); // partial Tuesday
  assert.equal(readStreakSummary(at("2026-10-06T23:30:00")).streak, 4);
  assert.equal(readStreakSummary(at("2026-10-07T00:01:00")).streak, 0);
  recordActivityToday(requiredOn(monday)[0], at("2026-10-07T09:00:00")); // Wednesday round
  assert.equal(JSON.parse(store.get(STREAK_COUNTER_KEY)).count, 0);
  completeDay(at("2026-10-07T10:00:00"));
  assert.equal(readStreakSummary(at("2026-10-07T10:00:00")).streak, 1);
});

test("finishing more rounds on an already completed day doesn't count it twice", () => {
  const monday = at("2026-10-05T22:00:00");
  freshStart(4, monday);
  const tuesday = hoursAfter(monday, 12);
  completeDay(tuesday);
  completeDay(hoursAfter(tuesday, 1));
  assert.equal(readStreakSummary(hoursAfter(tuesday, 1)).streak, 5);
});

test("a device without the v2 counter re-seeds once from the ledger and drops the old 24h counter", () => {
  store.clear();
  const today = at("2026-10-02T09:00:00"); // today not completed yet
  const ledger = {};
  for (let i = 1; i <= 9; i += 1) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    ledger[dayKey(day)] = requiredOn(day);
  }
  store.set(LEDGER_KEY, JSON.stringify(ledger));
  // A v1 counter reset by the old 24h rule doesn't carry over.
  store.set("spanish-quiz-streak-counter-v1", JSON.stringify({ count: 1, lastCompletedAt: at("2026-10-01T07:00:00").toISOString(), lastCompletedDay: "2026-10-01" }));
  assert.equal(readStreakSummary(today).streak, 9);
  assert.deepEqual(JSON.parse(store.get(STREAK_COUNTER_KEY)), { count: 9, lastCompletedDay: "2026-10-01" });
  assert.equal(store.has("spanish-quiz-streak-counter-v1"), false);
  // Completing today extends it to 10.
  completeDay(today);
  assert.equal(readStreakSummary(today).streak, 10);
});

test("the banked count isn't recomputed from the ledger, so a newly required activity can't lower it", () => {
  const monday = at("2026-10-05T22:00:00");
  freshStart(9, monday);
  store.set(LEDGER_KEY, JSON.stringify({})); // ledger shows nothing, as if every past day were now incomplete
  assert.equal(readStreakSummary(hoursAfter(monday, 2)).streak, 9);
});

// --- Daily goal = every activity on the board; a completed day stays completed ---

const COMPLETIONS_KEY = "spanish-quiz-completions-v1";

test("today's goal is the Board: an Activity moved to the Shelf isn't required, one added back is", () => {
  const monday = at("2026-10-05T10:00:00");
  freshStart(4, monday);
  const quiz = requiredOn(monday).find((id) => id !== "flashcards");
  store.set(BOARD_KEY, boardOf(ACTIVITY_IDS.filter((id) => id !== quiz)));
  assert.equal(readStreakSummary(monday).todayTotal, requiredOn(monday).length - 1);
  everythingOnBoard();
  assert.equal(readStreakSummary(monday).todayTotal, requiredOn(monday).length);
});

test("an Activity added after the day is completed doesn't undo it, and counts from the next day", () => {
  const monday = at("2026-10-05T10:00:00");
  freshStart(4, at("2026-10-04T22:00:00"));
  const quiz = requiredOn(monday).find((id) => id !== "flashcards");
  store.set(BOARD_KEY, boardOf(ACTIVITY_IDS.filter((id) => id !== quiz)));
  requiredOn(monday).filter((id) => id !== quiz).forEach((id) => recordActivityToday(id, monday));
  let summary = readStreakSummary(monday);
  assert.equal(summary.completedToday, true);
  assert.equal(summary.streak, 5);

  // Later the same day it is added to the Board.
  everythingOnBoard();
  const later = hoursAfter(monday, 2);
  summary = readStreakSummary(later);
  assert.equal(summary.completedToday, true);
  assert.equal(summary.todayDone, summary.todayTotal);
  assert.equal(summary.week[0].status, "today");
  assert.equal(summary.week[0].doneCount, summary.week[0].total);

  // The next day it's required like any other activity on the board.
  const tuesday = hoursAfter(monday, 24);
  summary = readStreakSummary(tuesday);
  assert.equal(summary.todayTotal, requiredOn(tuesday).length);
  assert.equal(summary.week[0].status, "done");
});

test("before the first Selection, today's goal is the Activities played so far", () => {
  const monday = at("2026-10-05T10:00:00");
  freshStart(0, at("2026-09-01T10:00:00"));
  store.delete(BOARD_KEY);
  recordActivityToday("gustar", monday);
  const summary = readStreakSummary(monday);
  assert.equal(summary.todayTotal, 1);
  assert.equal(summary.completedToday, true);
  assert.equal(summary.streak, 1);
});

test("an empty Board (its last Activity just Finished) completes the day only if a round was played", () => {
  const monday = at("2026-10-05T10:00:00");
  freshStart(2, at("2026-10-04T10:00:00"));
  store.set(BOARD_KEY, boardOf([]));
  assert.equal(readStreakSummary(monday).completedToday, false);
  recordActivityToday("gustar", monday);
  assert.equal(readStreakSummary(monday).completedToday, true);
});

// --- Backup/restore: the drawer's backup carries every streak and completion key ---

test("restoring the streak and completion keys on a wiped device brings back the streak, week bars and finished quizzes", () => {
  const monday = at("2026-10-05T07:00:00");
  freshStart(15, at("2026-10-04T07:00:00"));
  const quiz = requiredOn(monday).find((id) => id !== "flashcards");
  store.set(COMPLETIONS_KEY, JSON.stringify({ [quiz]: at("2026-10-01T10:00:00").toISOString() }));
  store.set(BOARD_KEY, boardOf(ACTIVITY_IDS.filter((id) => id !== quiz))); // Finished: on the Shelf
  requiredOn(monday).filter((id) => id !== quiz).forEach((id) => recordActivityToday(id, monday));
  recordFlashcardDayReviewed(dayKey(monday));
  const tuesday = at("2026-10-06T09:00:00");
  const before = readStreakSummary(tuesday);
  assert.equal(before.streak, 16);

  const backup = new Map([...STREAK_STORAGE_KEYS, ...QUIZ_COMPLETION_STORAGE_KEYS, BOARD_KEY]
    .filter((key) => store.has(key)).map((key) => [key, store.get(key)]));
  store.clear();
  backup.forEach((value, key) => store.set(key, value));

  assert.deepEqual(readStreakSummary(tuesday), before);
  assert.deepEqual(readFlashcardDaysReviewed(), [dayKey(monday)]);
});

// --- Day completed celebration: shown once on the board, only right after the round that completed the day ---

const { takeDayCelebration } = await import("../app/day-celebration.ts");

test("the round that completes the day queues one celebration for that day", () => {
  const monday = at("2026-10-05T22:00:00");
  freshStart(4, monday);
  const tuesday = hoursAfter(monday, 12);
  const [last, ...rest] = [...requiredOn(tuesday)].reverse();
  rest.forEach((id) => recordActivityToday(id, tuesday));
  assert.equal(takeDayCelebration(dayKey(tuesday)), false); // Not complete yet.
  recordActivityToday(last, tuesday);
  assert.equal(takeDayCelebration(dayKey(tuesday)), true);
  assert.equal(takeDayCelebration(dayKey(tuesday)), false); // Shown once.
  recordActivityToday(last, tuesday); // Another round on the completed day.
  assert.equal(takeDayCelebration(dayKey(tuesday)), false);
});

test("a celebration not seen on its day is dropped, not shown later", () => {
  const monday = at("2026-10-05T22:00:00");
  freshStart(4, monday);
  const tuesday = hoursAfter(monday, 12);
  completeDay(tuesday);
  assert.equal(takeDayCelebration(dayKey(hoursAfter(tuesday, 24))), false);
  assert.equal(takeDayCelebration(dayKey(tuesday)), false);
});

// --- Activity ids are permanent (decision 0009): unknown ids survive every write ---

const LOCKED_DAYS_KEY = "spanish-quiz-completed-days-v1";
const RETIRED = "retired-activity";

test("a ledger and locked days holding an unknown activity id keep it after a read and write cycle", () => {
  const monday = at("2026-10-05T10:00:00");
  const sunday = daysAgo(monday, 1);
  freshStart(1, at("2026-10-04T22:00:00"));
  store.set(LEDGER_KEY, JSON.stringify({ [sunday]: [...requiredOn(at("2026-10-04T22:00:00")), RETIRED] }));
  store.set(LOCKED_DAYS_KEY, JSON.stringify({ [sunday]: [RETIRED] }));

  // Completing today writes both the ledger and the locked days back.
  completeDay(monday);

  const ledger = JSON.parse(store.get(LEDGER_KEY));
  assert.ok(ledger[sunday].includes(RETIRED));
  assert.ok(ledger[dayKey(monday)].length > 0);
  const locked = JSON.parse(store.get(LOCKED_DAYS_KEY));
  assert.deepEqual(locked[sunday], [RETIRED]);
  assert.ok(locked[dayKey(monday)]);
});

test("a locked day whose activities are all unknown stays complete", () => {
  const tuesday = at("2026-10-06T10:00:00");
  const monday = daysAgo(tuesday, 1);
  freshStart(1, at("2026-10-05T22:00:00"));
  store.set(LEDGER_KEY, JSON.stringify({ [monday]: [RETIRED] }));
  store.set(LOCKED_DAYS_KEY, JSON.stringify({ [monday]: [RETIRED] }));
  const summary = readStreakSummary(tuesday);
  assert.equal(summary.streak, 1);
  assert.equal(summary.week[0].status, "done");
});

// --- A missed weekend doesn't break the streak (decision 0019) ---
// Thu 8 Oct, Fri 9, Sat 10, Sun 11, Mon 12, Tue 13 (2026).

const THURSDAY = at("2026-10-08T20:00:00");
const FRIDAY = at("2026-10-09T20:00:00");
const SATURDAY = at("2026-10-10T11:00:00");
const SUNDAY = at("2026-10-11T11:00:00");
const MONDAY = at("2026-10-12T19:00:00");
const TUESDAY = at("2026-10-13T08:00:00");

test("a skipped weekend keeps the streak, and Monday adds one", () => {
  freshStart(5, FRIDAY);
  assert.equal(readStreakSummary(SATURDAY).streak, 5);
  assert.equal(readStreakSummary(SUNDAY).streak, 5);
  assert.equal(readStreakSummary(at("2026-10-12T23:59:00")).streak, 5); // Monday not done yet
  recordActivityToday(requiredOn(SATURDAY)[0], SATURDAY); // a partial weekend day doesn't hurt either
  completeDay(MONDAY);
  assert.equal(readStreakSummary(MONDAY).streak, 6);
});

test("one weekend day done adds one, and the other can be skipped", () => {
  freshStart(5, FRIDAY);
  completeDay(SATURDAY);
  assert.equal(readStreakSummary(SATURDAY).streak, 6);
  assert.equal(readStreakSummary(at("2026-10-12T08:00:00")).streak, 6); // Sunday skipped
  completeDay(MONDAY);
  assert.equal(readStreakSummary(MONDAY).streak, 7);

  freshStart(5, FRIDAY);
  completeDay(SUNDAY); // Saturday skipped, Sunday done
  assert.equal(readStreakSummary(SUNDAY).streak, 6);
  completeDay(MONDAY);
  assert.equal(readStreakSummary(MONDAY).streak, 7);
});

test("both weekend days done add one each", () => {
  freshStart(5, FRIDAY);
  completeDay(SATURDAY);
  completeDay(SUNDAY);
  assert.equal(readStreakSummary(SUNDAY).streak, 7);
  completeDay(MONDAY);
  assert.equal(readStreakSummary(MONDAY).streak, 8);
});

test("a missed Friday still ends the streak, weekend or not", () => {
  freshStart(5, THURSDAY);
  assert.equal(readStreakSummary(at("2026-10-09T23:59:00")).streak, 5); // Friday not done yet
  assert.equal(readStreakSummary(SATURDAY).streak, 0);
  completeDay(SATURDAY);
  assert.equal(readStreakSummary(SATURDAY).streak, 1);
});

test("a missed Monday after a skipped weekend ends the streak", () => {
  freshStart(5, FRIDAY);
  assert.equal(readStreakSummary(TUESDAY).streak, 0);
  completeDay(TUESDAY);
  assert.equal(readStreakSummary(TUESDAY).streak, 1);
});

/** A ledger with every listed day complete. */
const ledgerOf = (days) => Object.fromEntries(days.map((day) => [day, requiredOn(at(`${day}T12:00:00`))]));

test("re-seeding from the ledger skips weekend days not done but stops at a missed weekday", () => {
  store.clear();
  everythingOnBoard();
  // Mon 28 Sep missed; Tue 29 Sep to Fri 2 Oct done; weekend skipped; Mon 5 to Fri 9 done; weekend skipped.
  store.set(LEDGER_KEY, JSON.stringify(ledgerOf([
    "2026-09-29", "2026-09-30", "2026-10-01", "2026-10-02",
    "2026-10-05", "2026-10-06", "2026-10-07", "2026-10-08", "2026-10-09",
  ])));
  const monday = at("2026-10-12T08:00:00"); // today not done yet
  assert.equal(readStreakSummary(monday).streak, 9);
  assert.deepEqual(JSON.parse(store.get(STREAK_COUNTER_KEY)), { count: 9, lastCompletedDay: "2026-10-09" });
  completeDay(MONDAY);
  assert.equal(readStreakSummary(MONDAY).streak, 10);
});
