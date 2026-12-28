import assert from "node:assert/strict";
import test from "node:test";
import { ALL_QUESTIONS } from "../app/quiz-data.ts";
import { SER_ESTAR_QUESTIONS } from "../app/ser-estar-data.ts";
import { PRETERITE_IMPERFECT_QUESTIONS } from "../app/preterite-imperfect-data.ts";
import { POR_PARA_QUESTIONS } from "../app/por-para-data.ts";
import { OBJECT_PRONOUN_QUESTIONS } from "../app/object-pronouns-data.ts";
import { SABER_CONOCER_QUESTIONS } from "../app/saber-conocer-data.ts";
import { REFLEXIVE_VERB_QUESTIONS } from "../app/reflexive-verbs-data.ts";
import { PRESENT_PERFECT_QUESTIONS } from "../app/present-perfect-data.ts";
import { PRESENT_CONTINUOUS_QUESTIONS } from "../app/present-continuous-data.ts";
import { CONDITIONALS_QUESTIONS } from "../app/conditionals-data.ts";
import { MISSING_LETTERS_QUESTIONS } from "../app/missing-letters-data.ts";
import { FLASHCARD_VERBS } from "../app/flashcards-data.ts";

// Decision 0003 and 0020: a bank has "about 150" sentences, so tests set a floor, not an exact count.
const MIN_BANK_SIZE = 100;

// Stage 6 of docs/issue-24-implementation-plan.md: a single, cross-cutting
// content-quality suite that checks every dataset against the same bar,
// rather than relying only on each dataset's own test file. The individual
// quiz-data.test.mjs / ser-estar-data.test.mjs / preterite-imperfect-data.test.mjs
// / flashcards.test.mjs files stay in place; this file is the one place that
// enumerates every bullet from the plan's Stage 6 checklist explicitly, and
// adds cross-dataset checks (id collisions across quizzes, duplicate
// prompt/answer content) that no single per-file test covers.

const QUIZZES = [
  { name: "Gustar-style verbs", questions: ALL_QUESTIONS },
  { name: "Ser vs Estar", questions: SER_ESTAR_QUESTIONS },
  { name: "Preterite vs Imperfect", questions: PRETERITE_IMPERFECT_QUESTIONS },
  { name: "Por vs Para", questions: POR_PARA_QUESTIONS },
  { name: "Object Pronouns", questions: OBJECT_PRONOUN_QUESTIONS },
  { name: "Saber vs Conocer", questions: SABER_CONOCER_QUESTIONS },
  { name: "Reflexive Verbs", questions: REFLEXIVE_VERB_QUESTIONS },
  { name: "Present Perfect", questions: PRESENT_PERFECT_QUESTIONS },
  { name: "Present Continuous", questions: PRESENT_CONTINUOUS_QUESTIONS },
  { name: "Conditionals", questions: CONDITIONALS_QUESTIONS },
  { name: "Missing Letters", questions: MISSING_LETTERS_QUESTIONS },
];

test("each quiz dataset has about 150 questions", () => {
  for (const { name, questions } of QUIZZES) {
    assert.ok(questions.length >= MIN_BANK_SIZE, `${name} should have about 150 questions, has ${questions.length}`);
  }
});

test("every quiz question has all required fields populated", () => {
  for (const { name, questions } of QUIZZES) {
    for (const question of questions) {
      assert.ok(question.before.length || question.after.length, `${name} #${question.id}: missing prompt text`);
      assert.ok(question.answer.trim(), `${name} #${question.id}: missing answer`);
      assert.ok(question.group.trim(), `${name} #${question.id}: missing group`);
      assert.ok(question.explanation.trim(), `${name} #${question.id}: missing explanation`);
      assert.ok(question.translation.trim(), `${name} #${question.id}: missing English translation`);
      assert.ok(question.distractors.length >= 1, `${name} #${question.id}: no wrong option`);
      for (const distractor of question.distractors) {
        assert.ok(distractor.trim(), `${name} #${question.id}: empty wrong option`);
        assert.notEqual(distractor, question.answer, `${name} #${question.id}: a wrong option equals the answer`);
      }
      assert.ok(question.tense === undefined || ["present", "preterite", "imperfect"].includes(question.tense), `${name} #${question.id}: invalid tense`);
      assert.ok(["basic", "intermediate", "advanced"].includes(question.level), `${name} #${question.id}: invalid level`);
    }
  }
});

test("question IDs are unique within each quiz and never collide across quizzes", () => {
  const seenGlobally = new Map();
  for (const { name, questions } of QUIZZES) {
    const ids = new Set();
    for (const question of questions) {
      assert.ok(!ids.has(question.id), `${name}: duplicate id ${question.id} within the same quiz`);
      ids.add(question.id);
      const owner = seenGlobally.get(question.id);
      assert.ok(!owner, owner && `id ${question.id} is used by both ${owner} and ${name}`);
      seenGlobally.set(question.id, name);
    }
  }
});

test("no quiz repeats the identical prompt/answer combination", () => {
  for (const { name, questions } of QUIZZES) {
    const seen = new Map();
    for (const question of questions) {
      const key = `${question.before}|${question.after}|${question.answer}`.trim().toLocaleLowerCase("es");
      const prior = seen.get(key);
      assert.ok(!prior, prior && `${name}: question #${question.id} duplicates #${prior}`);
      seen.set(key, question.id);
    }
  }
});

test("flashcard corpus is complete: 500 verbs, each with real Spanish/English content", () => {
  assert.equal(FLASHCARD_VERBS.length, 500);
  assert.equal(new Set(FLASHCARD_VERBS.map((card) => card.spanish)).size, 500);
  for (const card of FLASHCARD_VERBS) {
    assert.ok(card.spanish.trim(), `flashcard #${card.rank}: missing Spanish verb`);
    assert.ok(card.english.trim(), `flashcard #${card.rank}: missing English gloss`);
    assert.ok(card.example.trim(), `${card.spanish}: missing Spanish example`);
    assert.ok(card.exampleEnglish.trim(), `${card.spanish}: missing English example translation`);
    assert.notEqual(card.example, card.exampleEnglish, `${card.spanish}: example and translation are identical`);
  }
});

test("no flashcard example is a leftover generic placeholder", () => {
  for (const card of FLASHCARD_VERBS) {
    const generic = [`Voy a ${card.spanish} hoy.`, `Voy a ${card.spanish} eso hoy.`, `Voy a ${card.spanish} temprano.`];
    assert.ok(!generic.includes(card.example), `${card.spanish} still uses a generic placeholder example`);
  }
});

test("no two flashcards share the identical example sentence", () => {
  const seen = new Map();
  for (const card of FLASHCARD_VERBS) {
    const key = card.example.trim().toLocaleLowerCase("es");
    const prior = seen.get(key);
    assert.ok(!prior, prior && `${card.spanish} and ${prior} share the identical example sentence`);
    seen.set(key, card.spanish);
  }
});
