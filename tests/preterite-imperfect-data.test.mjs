import assert from "node:assert/strict";
import test from "node:test";
import { PRETERITE_IMPERFECT_CONJUGATIONS, PRETERITE_IMPERFECT_FORMS, PRETERITE_IMPERFECT_QUESTIONS } from "../app/preterite-imperfect-data.ts";

// Decision 0003 and 0020: a bank has "about 150" sentences, so tests set a floor, not an exact count.
const MIN_BANK_SIZE = 100;

test("Preterite vs Imperfect quiz is generated from complete templates", () => {
  assert.ok(PRETERITE_IMPERFECT_QUESTIONS.length >= MIN_BANK_SIZE, `bank has ${PRETERITE_IMPERFECT_QUESTIONS.length} questions`);
  for (const forms of Object.values(PRETERITE_IMPERFECT_FORMS)) assert.deepEqual(forms, ["preterite", "imperfect"]);
  assert.equal(new Set(PRETERITE_IMPERFECT_QUESTIONS.map((question) => question.id)).size, PRETERITE_IMPERFECT_QUESTIONS.length);
  assert.ok(PRETERITE_IMPERFECT_QUESTIONS.some((question) => question.tense === "preterite"));
  assert.ok(PRETERITE_IMPERFECT_QUESTIONS.some((question) => question.tense === "imperfect"));

  for (const question of PRETERITE_IMPERFECT_QUESTIONS) {
    assert.ok(PRETERITE_IMPERFECT_CONJUGATIONS[question.group], `${question.group} chart missing`);
    assert.ok(question.answer);
    assert.ok(question.distractors[0]);
    assert.notEqual(question.answer, question.distractors[0]);
    assert.doesNotMatch(question.answer, /^(preterite|imperfect)$/);
    assert.ok(question.translation);
    assert.ok(question.explanation);
  }
});

test("Preterite vs Imperfect conjugation charts cover only quiz verbs in all forms", () => {
  const expectedVerbs = new Set([
    "ir", "preparar", "salir", "llegar", "vivir", "explicar", "ponerse", "empezar",
    "hablar", "comer", "escribir", "trabajar", "estudiar", "comprar", "leer", "decidir",
    "tener", "hacer", "poder", "querer", "decir", "dar", "poner", "saber",
  ]);
  assert.deepEqual(new Set(Object.keys(PRETERITE_IMPERFECT_CONJUGATIONS)), expectedVerbs);

  for (const verb of expectedVerbs) {
    const forms = PRETERITE_IMPERFECT_CONJUGATIONS[verb];
    assert.equal(forms.length, 6, `${verb} should have six subject forms`);
    for (const row of forms) {
      assert.ok(row.subject);
      assert.ok(row.preterite);
      assert.ok(row.imperfect);
      assert.notEqual(row.preterite, row.imperfect);
    }
  }
});
