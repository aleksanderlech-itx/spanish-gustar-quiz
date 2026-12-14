import assert from "node:assert/strict";
import test from "node:test";
import { ALL_QUESTIONS, QUESTION_BANKS, VERB_FORMS } from "../app/quiz-data.ts";

// Decision 0003 and 0020: a bank has "about 150" sentences, so tests set a floor, not an exact count.
const MIN_BANK_SIZE = 100;

test("quiz content is complete and independent from interface code", () => {
  assert.ok(ALL_QUESTIONS.length >= MIN_BANK_SIZE, `bank has ${ALL_QUESTIONS.length} questions`);
  assert.deepEqual(Object.keys(QUESTION_BANKS), Object.keys(VERB_FORMS));
  assert.equal(new Set(ALL_QUESTIONS.map((question) => question.id)).size, ALL_QUESTIONS.length);
});

test("every question supplies the data required by the reusable interface", () => {
  for (const question of ALL_QUESTIONS) {
    assert.ok(question.before.length || question.after.length);
    assert.ok(question.answer.trim());
    assert.ok(question.group.trim());
    assert.ok(question.translation.trim());
    assert.ok(question.explanation.trim());
    assert.match(question.answer, /^(me|te|le|nos|les)\s+\S+/);
  }
});

test("Gustar's stored wrong options are the ones the round offered before #152", () => {
  const PRONOUNS = ["me", "te", "le", "nos", "les"];
  for (const question of ALL_QUESTIONS) {
    // The pre-#152 rule: the answer, the right pronoun with the other verb form, then other pronouns.
    const before = new Set([question.answer]);
    const forms = VERB_FORMS[question.group];
    before.add(`${question.objectPronoun} ${forms.find((form) => form !== question.verbAnswer) ?? question.verbAnswer}`);
    PRONOUNS.filter((pronoun) => pronoun !== question.objectPronoun).forEach((pronoun) => before.add(`${pronoun} ${question.verbAnswer}`));
    assert.deepEqual([question.answer, ...question.distractors], [...before].slice(0, 3), `#${question.id}`);
  }
});
