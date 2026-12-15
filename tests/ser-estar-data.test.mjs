import assert from "node:assert/strict";
import test from "node:test";
import { SER_ESTAR_QUESTIONS } from "../app/ser-estar-data.ts";

// Decision 0003 and 0020: a bank has "about 150" sentences, so tests set a floor, not an exact count.
const MIN_BANK_SIZE = 100;

test("Ser vs Estar quiz uses original, complete question records", () => {
  assert.ok(SER_ESTAR_QUESTIONS.length >= MIN_BANK_SIZE, `bank has ${SER_ESTAR_QUESTIONS.length} questions`);
  assert.equal(new Set(SER_ESTAR_QUESTIONS.map((question) => question.id)).size, SER_ESTAR_QUESTIONS.length);
  for (const question of SER_ESTAR_QUESTIONS) {
    assert.doesNotMatch(question.answer, /^(ser|estar)$/);
    assert.ok(question.distractors[0]);
    assert.notEqual(question.answer, question.distractors[0]);
    assert.ok(question.translation);
    assert.ok(question.explanation);
  }
});
