import assert from "node:assert/strict";
import test from "node:test";
import { availableQuestions, filterQuestions, isAnswerCorrect, isCompletionUnearned, getMissedIds, restartSelectedHistory, ruleForTense, scoreRound } from "../app/quiz-logic.ts";

const questions = [
  { id: 1, group: "gustar", answer: "gusta", tense: "present", level: "basic" },
  { id: 2, group: "gustar", answer: "gustan", tense: "present", level: "intermediate" },
  { id: 3, group: "doler", answer: "duelen", tense: "present", level: "advanced" },
  { id: 4, group: "gustar", answer: "gusta", tense: "present", level: "basic" },
];

const history = [{
  date: "2026-08-03T08:00:00.000Z", score: 1, percent: 50,
  questionIds: [1, 2], answers: ["gusta", "gustó"], missedIds: [2], mode: "regular", tense: "present",
}];

test("filters combine level and verb", () => {
  assert.deepEqual(filterQuestions(questions, { level: "basic", verb: "gustar" }).map((q) => q.id), [1, 4]);
  assert.deepEqual(filterQuestions(questions, { level: "advanced", verb: "doler" }).map((q) => q.id), [3]);
});

test("scores trimmed, case-insensitive answers and reports missed IDs", () => {
  assert.deepEqual(scoreRound(questions.slice(0, 2), [" GUSTA ", "gustan"]), { missedIds: [], score: 2, percent: 100 });
  assert.deepEqual(scoreRound(questions.slice(0, 2), ["gustan", "gustan"]), { missedIds: [1], score: 1, percent: 50 });
});

test("regular rounds avoid seen questions while review is limited to filtered missed questions", () => {
  assert.deepEqual(availableQuestions(questions, history, false).map((q) => q.id), [3, 4]);
  assert.deepEqual(availableQuestions(filterQuestions(questions, { tense: "past", level: "all", verb: "all" }), history, true).map((q) => q.id), [2]);
});

test("a later correct review removes an item from the missed list", () => {
  const reviewed = [...history, { date: "2026-08-03T08:05:00.000Z", score: 1, percent: 100, questionIds: [2], answers: ["gustaron"], missedIds: [], mode: "review", tense: "past" }];
  assert.deepEqual(getMissedIds(reviewed), []);
});

test("restarting a selected set preserves unrelated regular and all review history", () => {
  const extended = [...history, { date: "2026-08-03T09:00:00.000Z", score: 1, percent: 100, questionIds: [3], answers: ["dolerán"], missedIds: [], mode: "regular", tense: "future" }, { date: "2026-08-03T09:05:00.000Z", score: 0, percent: 0, questionIds: [2], answers: ["gustó"], missedIds: [2], mode: "review", tense: "past" }];
  const restarted = restartSelectedHistory(extended, new Set([2]));
  assert.deepEqual(restarted.map((item) => item.questionIds), [[1], [3], [2]]);
  assert.equal(restarted[0].percent, 100);
  assert.equal(restarted[2].mode, "review");
});

test("learning guidance covers complex present-tense subjects", () => {
  assert.match(ruleForTense().body, /clause/);
  assert.match(ruleForTense().plural, /gustan/);
});

test("a completion saved before every sentence was answered is unearned, whatever the filters", () => {
  const questions = [{ id: 1 }, { id: 2 }, { id: 3 }];
  const round = (date, questionIds, mode = "regular") => ({ date, questionIds, missedIds: [], mode });
  const completedAt = "2026-10-01T10:00:00.000Z";
  // Only the filtered sentences 1 and 2 were answered when it was marked finished.
  assert.equal(isCompletionUnearned(questions, [round("2026-10-01T09:00:00.000Z", [1, 2])], completedAt), true);
  // Every sentence answered: a real completion.
  assert.equal(isCompletionUnearned(questions, [round("2026-09-30T09:00:00.000Z", [1, 2]), round("2026-10-01T09:00:00.000Z", [3])], completedAt), false);
  // Redone after completing: no regular rounds from before the completion are left, so it stays finished.
  assert.equal(isCompletionUnearned(questions, [round("2026-10-02T09:00:00.000Z", [1])], completedAt), false);
  // Review rounds don't count as answering the set.
  assert.equal(isCompletionUnearned(questions, [round("2026-10-01T08:00:00.000Z", [1, 2]), round("2026-10-01T09:00:00.000Z", [3], "review")], completedAt), true);
});

test("sentenceParts joins the blank without stray spaces and capitalizes an opening answer", async () => {
  const { sentenceParts } = await import("../app/quiz-logic.ts");
  assert.deepEqual(sentenceParts({ before: "¿", answer: "sabes", after: "qué hora es?" }), { before: "¿", answer: "Sabes", after: " qué hora es?" });
  assert.deepEqual(sentenceParts({ before: "", answer: "me gustan", after: "los conciertos de rock." }), { before: "", answer: "Me gustan", after: " los conciertos de rock." });
  assert.deepEqual(sentenceParts({ before: "Mientras nosotros", answer: "hablábamos", after: ", él se calló." }), { before: "Mientras nosotros ", answer: "hablábamos", after: ", él se calló." });
  assert.deepEqual(sentenceParts({ before: "¿El café? Yo", answer: "lo", after: "tomo sin azúcar." }), { before: "¿El café? Yo ", answer: "lo", after: " tomo sin azúcar." });
  assert.deepEqual(sentenceParts({ before: "Hoy hace frío.", answer: "me duele", after: "la cabeza." }), { before: "Hoy hace frío. ", answer: "Me duele", after: " la cabeza." });
});

test("a sentence added after a completion does not make it unearned (decision 0020)", () => {
  const round = (date, questionIds, mode = "regular") => ({ date, questionIds, missedIds: [], mode });
  const completedAt = "2026-10-01T10:00:00.000Z";
  const history = [round("2026-10-01T09:00:00.000Z", [1, 2, 3])];
  const grown = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }];
  // Sentence 4 was added later. With the ids recorded at completion, the completion stands.
  assert.equal(isCompletionUnearned(grown, history, completedAt, [1, 2, 3]), false);
  // A completion saved before ids were recorded still counts every current sentence.
  assert.equal(isCompletionUnearned(grown, history, completedAt), true);
  // A sentence removed later does not matter either.
  assert.equal(isCompletionUnearned([{ id: 1 }, { id: 3 }], history, completedAt, [1, 2, 3]), false);
  // A recorded sentence that was never answered still makes it unearned.
  assert.equal(isCompletionUnearned(grown, [round("2026-10-01T09:00:00.000Z", [1, 2])], completedAt, [1, 2, 3]), true);
});

test("typed answers ignore a combining accent, extra spaces and edge punctuation", () => {
  const está = { answer: "está" };
  assert.equal(isAnswerCorrect("está", está), true);
  assert.equal(isAnswerCorrect("nos  encanta", { answer: "nos encanta" }), true);
  assert.equal(isAnswerCorrect("es.", { answer: "es" }), true);
  assert.equal(isAnswerCorrect("¡Es!", { answer: "es" }), true);
});

test("a wrong accent is still wrong", () => {
  assert.equal(isAnswerCorrect("esta", { answer: "está" }), false);
  assert.equal(isAnswerCorrect("", { answer: "es" }), false);
});

test("acceptedAnswers adds more correct forms, and scoreRound uses them", () => {
  const question = { id: 1, group: "g", level: "basic", answer: "vosotros habéis", acceptedAnswers: ["habéis"] };
  assert.equal(isAnswerCorrect("Habéis", question), true);
  assert.deepEqual(scoreRound([question], ["habéis"]).missedIds, []);
  assert.deepEqual(scoreRound([question], ["has"]).missedIds, [1]);
});
