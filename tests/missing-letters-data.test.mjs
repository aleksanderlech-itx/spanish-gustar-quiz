import assert from "node:assert/strict";
import test from "node:test";
import { MISSING_LETTERS_CHART, MISSING_LETTERS_FORMS, MISSING_LETTERS_GROUPS, MISSING_LETTERS_QUESTIONS } from "../app/missing-letters-data.ts";
import { MISSING_LETTERS_EXPLANATIONS } from "../app/explanations-missing-letters.ts";
import { SOURCED_QUIZ_PAIRS } from "../app/sourced-quiz-content.ts";
import { QUIZ_CONFIG } from "../app/quiz-config.ts";
import { isAnswerCorrect, sentenceParts } from "../app/quiz-logic.ts";

// Decision 0003 and 0020: a bank has "about 150" sentences, so tests set a floor, not an exact count.
const MIN_BANK_SIZE = 100;

const LETTER = /[\p{L}]/u;
const fold = (value) => value.normalize("NFC").toLocaleLowerCase("es");
const sentence = (question) => `${question.before}${question.answer}${question.after}`;
/** The word the blank sits in, with the given letters in the blank. */
const wordWith = (question, letters) => {
  const before = [...question.before].reverse();
  const start = before.findIndex((char) => !LETTER.test(char));
  const left = (start === -1 ? before : before.slice(0, start)).reverse().join("");
  const right = [...question.after];
  const end = right.findIndex((char) => !LETTER.test(char));
  return fold(`${left}${letters}${end === -1 ? right.join("") : right.slice(0, end).join("")}`);
};

// Project rule 13: a wrong option is never right in another reading. These real words are one letter away from
// a word in the bank, so no wrong option may spell any of them.
const REAL_WORDS_ONE_LETTER_AWAY = new Set([
  "pero", "perro", "caro", "carro", "cero", "cerro", "coro", "corro", "para", "parra", "ano", "año", "pollo", "poyo",
  "callo", "cayo", "valla", "vaya", "rallo", "rayo", "tubo", "tuvo", "hay", "ay", "baso", "vaso", "bello", "vello",
  "botar", "votar", "tuvo", "tubo", "sima", "cima", "casa", "caza", "cesa", "sesa", "masa", "maza", "ora", "hora",
  "ola", "hola", "onda", "honda", "echo", "hecho", "asta", "hasta", "aya", "haya",
]);

test("missing letters bank has about 150 questions with stable, contiguous ids and one explanation each", () => {
  assert.ok(MISSING_LETTERS_QUESTIONS.length >= MIN_BANK_SIZE, `bank has ${MISSING_LETTERS_QUESTIONS.length} questions`);
  assert.deepEqual(MISSING_LETTERS_QUESTIONS.map((question) => question.id), Array.from({ length: MISSING_LETTERS_QUESTIONS.length }, (_, index) => 12001 + index));
  assert.deepEqual(Object.keys(MISSING_LETTERS_EXPLANATIONS).map(Number), MISSING_LETTERS_QUESTIONS.map((question) => question.id));
});

test("the seven subtopics keep their permanent names and the agreed sizes", () => {
  assert.deepEqual([...MISSING_LETTERS_GROUPS], ["accents", "b-v", "g-j", "silent-h", "ll-y", "c-z-qu-x", "rr-and-ntilde"]);
  assert.deepEqual(Object.keys(MISSING_LETTERS_FORMS), [...MISSING_LETTERS_GROUPS]);
  const sizes = Object.fromEntries(MISSING_LETTERS_GROUPS.map((group) => [group, MISSING_LETTERS_QUESTIONS.filter((question) => question.group === group).length]));
  assert.deepEqual(sizes, { accents: 24, "b-v": 22, "g-j": 20, "silent-h": 20, "ll-y": 20, "c-z-qu-x": 22, "rr-and-ntilde": 22 });
  assert.deepEqual(Object.keys(QUIZ_CONFIG["missing-letters"].groupLabels), [...MISSING_LETTERS_GROUPS]);
});

test("every blank is one or two letters inside a word, and the whole sentence comes from its pair", () => {
  for (const question of MISSING_LETTERS_QUESTIONS) {
    assert.equal(question.inWord, true, `#${question.id}: in-word blank`);
    assert.ok([...question.answer].length >= 1 && [...question.answer].length <= 2, `#${question.id}: one or two letters`);
    assert.ok([...question.answer].every((char) => LETTER.test(char)), `#${question.id}: the answer is letters only`);
    assert.equal(sentence(question), SOURCED_QUIZ_PAIRS[question.id].spanish, `#${question.id}: shown sentence drifted from its pair`);
    assert.ok(question.translation.trim(), `#${question.id}: missing translation`);
    assert.ok(question.explanation.trim(), `#${question.id}: missing explanation`);
    assert.ok(/[.?!]$/.test(question.after), `#${question.id}: the sentence ends with its punctuation`);
    // The blank touches the word: letters on one side at least.
    const touches = LETTER.test([...question.before].at(-1) ?? "") || LETTER.test([...question.after][0] ?? "");
    assert.ok(touches, `#${question.id}: the blank is not inside a word`);
  }
});

test("the wrong option is one different spelling that no Spanish word has (project rule 13)", () => {
  const words = new Set();
  for (const question of MISSING_LETTERS_QUESTIONS) {
    assert.equal(question.distractors.length, 1, `#${question.id}: two options`);
    const [wrong] = question.distractors;
    assert.notEqual(fold(wrong), fold(question.answer), `#${question.id}: wrong option equals answer`);
    const right = wordWith(question, question.answer);
    const wrongWord = wordWith(question, wrong);
    assert.ok(!REAL_WORDS_ONE_LETTER_AWAY.has(wrongWord), `#${question.id}: ${wrongWord} is a real word`);
    assert.notEqual(wrongWord, right, `#${question.id}: both options spell the same word`);
    assert.ok(!words.has(right), `#${question.id}: ${right} is used twice`);
    words.add(right);
  }
});

test("typed answers are strict: the accent counts, the letter case does not", () => {
  const avion = MISSING_LETTERS_QUESTIONS.find((question) => question.answer === "ó");
  assert.equal(isAnswerCorrect("ó", avion), true);
  assert.equal(isAnswerCorrect("Ó", avion), true);
  assert.equal(isAnswerCorrect("o", avion), false, "the unaccented letter is wrong");
  const ahora = MISSING_LETTERS_QUESTIONS.find((question) => question.answer === "ho");
  assert.equal(isAnswerCorrect("ho", ahora), true);
  assert.equal(isAnswerCorrect("o", ahora), false, "the silent h counts");
});

test("an in-word blank keeps its text exactly: no spaces added, no capital letter added", () => {
  const first = MISSING_LETTERS_QUESTIONS[0];
  assert.deepEqual(sentenceParts(first), { before: first.before, answer: first.answer, after: first.after });
  for (const question of MISSING_LETTERS_QUESTIONS) {
    const parts = sentenceParts(question);
    assert.equal(`${parts.before}${parts.answer}${parts.after}`, SOURCED_QUIZ_PAIRS[question.id].spanish, `#${question.id}`);
  }
  // A normal blank still gets its spaces and its capital letter.
  assert.deepEqual(sentenceParts({ before: "", answer: "me", after: "gusta." }), { before: "", answer: "Me", after: " gusta." });
});

test("the spelling chart is one shared section of rules, without dashes", () => {
  const quiz = QUIZ_CONFIG["missing-letters"];
  assert.equal(quiz.chart.sections, "shared");
  assert.equal(quiz.chartLabel, "Spelling chart");
  assert.deepEqual(quiz.chart.blocks("", quiz.forms).map((block) => block.tenseLabel), MISSING_LETTERS_CHART.map((table) => table.title));
  for (const table of MISSING_LETTERS_CHART) {
    assert.ok(table.rows.length > 0, table.title);
    for (const row of table.rows) assert.doesNotMatch(`${row.label} ${row.form}`, /[\u2013\u2014]/u, `${table.title}: no dashes`);
  }
});
