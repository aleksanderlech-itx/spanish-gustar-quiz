#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";

import { QUIZ_CONFIG, QUIZ_IDS } from "../app/quiz-config.ts";
import { SENTENCE_BUILDER_ITEMS } from "../app/sentence-builder-data.ts";
import { FLASHCARD_VERBS } from "../app/flashcards-data.ts";
import { CURATED_FLASHCARD_OVERRIDES } from "./curated-flashcard-overrides.mjs";
import { CURATED_FLAGGED_QUIZ_OVERRIDES } from "./curated-flagged-quiz-overrides.mjs";
import { CURATED_OBJECT_PRONOUN_PAIRS } from "./curated-object-pronoun-all.mjs";
import { CURATED_QUIZ_OVERRIDES } from "./curated-quiz-overrides.mjs";
import { CURATED_POR_PARA_PAIRS } from "./curated-por-para-all.mjs";
import { CURATED_SABER_CONOCER_PAIRS } from "./curated-saber-conocer-all.mjs";
import { ORIGINAL_REFLEXIVE_VERB_PAIRS } from "./original-reflexive-verbs-pairs.mjs";
import { ORIGINAL_PRESENT_PERFECT_PAIRS } from "./original-present-perfect-pairs.mjs";
import { ORIGINAL_PRESENT_CONTINUOUS_PAIRS } from "./original-present-continuous-pairs.mjs";
import { ORIGINAL_CONDITIONALS_PAIRS } from "./original-conditionals-pairs.mjs";
import { ORIGINAL_MISSING_LETTERS_PAIRS } from "./original-missing-letters-pairs.mjs";
import { PINNED_CORPUS_PAIRS } from "./pinned-corpus-pairs.mjs";
import { RESTORED_GUSTAR_PAIRS } from "./restored-gustar-pairs.mjs";
import { RESTORED_SER_ESTAR_PAIRS } from "./restored-ser-estar-pairs.mjs";
import { RESTORED_PRETERITE_IMPERFECT_PAIRS } from "./restored-preterite-imperfect-pairs.mjs";
import { RESTORED_OBJECT_PRONOUN_PAIRS } from "./restored-object-pronouns-pairs.mjs";
import { RESTORED_SABER_CONOCER_PAIRS } from "./restored-saber-conocer-pairs.mjs";
import { RESTORED_FLASHCARD_PAIRS } from "./restored-flashcard-pairs.mjs";

// Usage:
//   node --experimental-strip-types scripts/build-sourced-content.mjs [spa.txt] [--check]
//
// Without spa.txt the generator needs no outside file: every corpus pair already in use is
// pinned in scripts/pinned-corpus-pairs.mjs and its text is recorded in
// docs/content-attribution.csv, which is read back here. The corpus file is needed only to
// pick a NEW corpus sentence for an item that has no override and no recorded pin.
//
// --check writes nothing and fails when the generated files differ from the committed ones.
const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const corpusPath = args.find((arg) => !arg.startsWith("--"));
const ATTRIBUTION_CSV = "docs/content-attribution.csv";

const corpusText = corpusPath ? await readFile(resolve(corpusPath), "utf8") : "";
if (corpusPath) {
  // Picks made so far came from this snapshot (spa-eng.zip of 2026-02-13). Another snapshot
  // is fine for new picks, because each pick is pinned and recorded once it is made.
  const corpusHash = createHash("sha256").update(corpusText).digest("hex");
  const originalCorpusHash = "eb9502b1ce4c6f2342795343c1f119f167f48c58af3e45d98a6ae0f16f0984f1";
  if (corpusHash !== originalCorpusHash) {
    console.warn(`Note: this corpus is not the 2026-02-13 snapshot (SHA-256 ${corpusHash}). Pin every new pick.`);
  }
}

const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') { field += '"'; index += 1; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") { row.push(field); field = ""; }
    else if (char === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else field += char;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
};

// Corpus pairs already chosen, as recorded by the last run: "<type>:<key>" -> row.
const recordedCorpusPairs = new Map();
try {
  const [, ...rows] = parseCsv(await readFile(resolve(ATTRIBUTION_CSV), "utf8"));
  for (const [type, key, spanish, english, license, attribution, modified] of rows) {
    if (license === "CC BY 2.0 France" && modified === "false") recordedCorpusPairs.set(`${type}:${key}`, { english, spanish, attribution });
  }
} catch (error) {
  if (!corpusPath) throw new Error(`${ATTRIBUTION_CSV} is missing and no corpus file was given: ${error.message}`);
}

const corpusRows = corpusText
  .split("\n")
  .filter(Boolean)
  .map((line, index) => {
    const [english, spanish, attribution] = line.split("\t");
    if (!english || !spanish || !attribution) throw new Error(`Malformed corpus row ${index + 1}`);
    return { english, spanish, attribution };
  })
  .filter((row) => ![
    "#26047",
    "#56790",
    "#267218",
    "#407685",
    "#727306",
    "#953469",
    "#1094391",
    "#1109922",
    "#1334559",
    "#1712909",
    "#2852719",
    "#4487200",
    "#12291569",
  ].some((id) => row.attribution.includes(id)));

// Every registered quiz, in registry order (issue #162): a new quiz is covered with no edit here.
const groups = QUIZ_IDS.map((id) => [id, QUIZ_CONFIG[id].questions]);

const fold = (value) => value.normalize("NFC").toLocaleLowerCase("es");
const tokens = (value) => fold(value).match(/\p{L}+/gu) ?? [];
const phraseKey = (value) => tokens(value).join(" ");
const requiredPhrases = new Set([
  ...groups.flatMap(([, questions]) => questions.map((question) => phraseKey(question.answer))),
  ...FLASHCARD_VERBS.map((card) => phraseKey(card.spanish)),
]);
const phraseLengths = [...new Set([...requiredPhrases].map((phrase) => phrase.split(" ").length))];
const candidatesByPhrase = new Map([...requiredPhrases].map((phrase) => [phrase, []]));

for (const row of corpusRows) {
  const rowTokens = tokens(row.spanish);
  const found = new Set();
  for (const length of phraseLengths) {
    for (let index = 0; index <= rowTokens.length - length; index += 1) {
      const phrase = rowTokens.slice(index, index + length).join(" ");
      if (requiredPhrases.has(phrase)) found.add(phrase);
    }
  }
  for (const phrase of found) candidatesByPhrase.get(phrase).push(row);
}

const wordCount = (value) => tokens(value).length;
const qualityScore = (row) => {
  const spanishWords = wordCount(row.spanish);
  const englishWords = wordCount(row.english);
  let score = Math.abs(spanishWords - 9) + Math.abs(englishWords - 9) * 0.5;
  if (spanishWords < 4 || spanishWords > 18) score += 100;
  if (englishWords < 4 || englishWords > 22) score += 100;
  if (row.spanish.length > 140 || row.english.length > 160) score += 100;
  if (!/[.!?]$/.test(row.spanish) || !/[.!?]$/.test(row.english)) score += 5;
  if (/\.\.\.|[_<>]/.test(row.spanish) || /\.\.\.|[_<>]/.test(row.english)) score += 50;
  return score;
};

for (const candidates of candidatesByPhrase.values()) {
  candidates.sort((a, b) => qualityScore(a) - qualityScore(b) || a.spanish.localeCompare(b.spanish, "es"));
}

const exactPhraseRegex = (phrase) => {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<!\\p{L})${escaped}(?!\\p{L})`, "iu");
};

const usedSpanish = new Set();
// Reserve every pinned row up front so no unpinned item can take it first.
const pinnedRows = new Map();
for (const [pinKey, attribution] of Object.entries(PINNED_CORPUS_PAIRS)) {
  const recorded = recordedCorpusPairs.get(pinKey);
  const row = recorded?.attribution === attribution
    ? recorded
    : corpusRows.find((candidate) => candidate.attribution === attribution);
  if (!row) {
    throw new Error(corpusPath
      ? `Pinned corpus pair for ${pinKey} is not in the corpus: ${attribution}`
      : `Pinned corpus pair for ${pinKey} is not recorded in ${ATTRIBUTION_CSV}. Pass the corpus file (docs/content-sources.md).`);
  }
  pinnedRows.set(pinKey, row);
  usedSpanish.add(fold(row.spanish));
}
const usedExercisePrompts = new Set();
const exercisePromptKey = (sentence, phrase) => {
  const match = exactPhraseRegex(phrase).exec(sentence);
  if (!match) return "";
  return fold(`${sentence.slice(0, match.index)} ___ ${sentence.slice(match.index + match[0].length)}`)
    .replace(/[¿?¡!.,]/g, "")
    .replace(/\s+/g, " ")
    .trim();
};
const selectCorpusPair = (key, pinKey, phrase, alternate = "", requireLeadingText = false) => {
  const regex = exactPhraseRegex(phrase);
  const pinned = pinnedRows.get(pinKey);
  if (pinned) {
    if (!regex.test(pinned.spanish)) throw new Error(`Pinned corpus pair for ${key} does not contain ${phrase}`);
    return { ...pinned, license: "CC BY 2.0 France", modified: false };
  }
  if (!corpusPath) {
    throw new Error(`${key} has no override and no pinned corpus pair. Write an original pair for it, or pass the corpus file to pick one (docs/content-sources.md).`);
  }
  const answerTokens = tokens(phrase);
  const alternateTokens = tokens(alternate);
  const alternateIsPartOfAnswer = alternateTokens.length > 0 && answerTokens.join(" ").includes(alternateTokens.join(" "));
  const alternateRegex = alternate && !alternateIsPartOfAnswer ? exactPhraseRegex(alternate) : null;
  const selected = (candidatesByPhrase.get(phraseKey(phrase)) ?? []).find((row) => {
    const match = regex.exec(row.spanish);
    if (!match || alternateRegex?.test(row.spanish) || usedSpanish.has(fold(row.spanish))) return false;
    if (usedExercisePrompts.has(exercisePromptKey(row.spanish, phrase))) return false;
    if (!requireLeadingText) return true;
    const before = row.spanish.slice(0, match.index).trim();
    return Boolean(before) && !/[.?!¿¡]$/.test(before);
  });
  if (!selected) throw new Error(`No corpus pair for ${key}: ${phrase}`);
  usedSpanish.add(fold(selected.spanish));
  console.warn(`New corpus pick. Add to scripts/pinned-corpus-pairs.mjs:\n  ${JSON.stringify(pinKey)}: ${JSON.stringify(selected.attribution)},`);
  return { ...selected, license: "CC BY 2.0 France", modified: false };
};

const curatedPair = (pair) => ({
  attribution: "Spanish Editorial Learning; original project content; https://creativecommons.org/licenses/by/4.0/",
  license: "CC BY 4.0",
  modified: true,
  ...pair,
});

// Pre-#108 originals take precedence over every other source.
const RESTORED_PAIRS = {
  gustar: RESTORED_GUSTAR_PAIRS,
  "ser-estar": RESTORED_SER_ESTAR_PAIRS,
  "preterite-imperfect": RESTORED_PRETERITE_IMPERFECT_PAIRS,
  "object-pronouns": RESTORED_OBJECT_PRONOUN_PAIRS,
  "saber-conocer": RESTORED_SABER_CONOCER_PAIRS,
  // Written for this bank from the start (#68), so every pair is original content.
  "reflexive-verbs": ORIGINAL_REFLEXIVE_VERB_PAIRS,
  // Written for this bank from the start (#69), so every pair is original content.
  "present-perfect": ORIGINAL_PRESENT_PERFECT_PAIRS,
  // Written for this bank from the start (#70), so every pair is original content.
  "present-continuous": ORIGINAL_PRESENT_CONTINUOUS_PAIRS,
  // Written for this bank from the start (off-roadmap, approved 2026-11-28), so every pair is original content.
  conditionals: ORIGINAL_CONDITIONALS_PAIRS,
  // Written for this bank from the start (#25), so every pair is original content.
  "missing-letters": ORIGINAL_MISSING_LETTERS_PAIRS,
};

// Hand-curated pairs per bank. A bank without curated pairs is simply absent.
const CURATED_PAIRS = {
  gustar: CURATED_QUIZ_OVERRIDES.gustar,
  "preterite-imperfect": CURATED_QUIZ_OVERRIDES.preteriteImperfect,
  "por-para": CURATED_POR_PARA_PAIRS,
  "object-pronouns": CURATED_OBJECT_PRONOUN_PAIRS,
  "saber-conocer": CURATED_SABER_CONOCER_PAIRS,
};

const quizPairs = {};
const provenance = [];
for (const [group, questions] of groups) {
  for (const question of questions) {
    const override = RESTORED_PAIRS[group]?.[question.id]
      ?? CURATED_FLAGGED_QUIZ_OVERRIDES[question.id]
      ?? CURATED_PAIRS[group]?.[question.id];
    if (RESTORED_PAIRS[group]?.[question.id] && (
      CURATED_FLAGGED_QUIZ_OVERRIDES[question.id] ?? CURATED_PAIRS[group]?.[question.id]
    )) {
      throw new Error(`${group} #${question.id} is restored but still has a superseded override; remove it`);
    }
    if (override && PINNED_CORPUS_PAIRS[`quiz-${group}:${question.id}`]) {
      throw new Error(`${group} #${question.id} uses a curated pair but is still pinned; remove its pin`);
    }
    const pair = override
      ? curatedPair(override)
      : selectCorpusPair(`${group} #${question.id}`, `quiz-${group}:${question.id}`, question.answer, question.objectPronoun ?? question.distractors[0], group === "object-pronouns");
    // A blank inside a word (Missing Letters) is checked as the whole sentence, since the answer is not a word.
    if (question.inWord) {
      if (`${question.before}${question.answer}${question.after}` !== pair.spanish) {
        throw new Error(`${group} #${question.id} does not match its in-word blank`);
      }
    } else if (!exactPhraseRegex(question.answer).test(pair.spanish)) {
      throw new Error(`${group} #${question.id} does not contain answer ${question.answer}`);
    }
    const promptKey = question.inWord ? fold(`${question.before}___${question.after}`) : exercisePromptKey(pair.spanish, question.answer);
    if (usedExercisePrompts.has(promptKey)) throw new Error(`Duplicate exercise prompt for ${group} #${question.id}`);
    usedExercisePrompts.add(promptKey);
    quizPairs[question.id] = { spanish: pair.spanish, english: pair.english };
    provenance.push({ type: `quiz-${group}`, key: question.id, ...pair });
  }
}

// Sentence Builder Items keep their pair in app/sentence-builder-data.ts (decision 0013). Each must be an
// unchanged, allowed corpus row with the same attribution; it is then listed in the manifest.
for (const item of SENTENCE_BUILDER_ITEMS) {
  // Without the corpus file, the row recorded by the last run stands in for it (#155).
  const recorded = recordedCorpusPairs.get(`sentence-builder:${item.id}`);
  const row = corpusPath
    ? corpusRows.find((candidate) => candidate.spanish === item.spanish && candidate.english === item.english)
    : recorded?.spanish === item.spanish && recorded?.english === item.english ? recorded : undefined;
  if (!row) {
    throw new Error(corpusPath
      ? `sentence-builder #${item.id} is not an allowed corpus row: ${item.spanish}`
      : `sentence-builder #${item.id} is not recorded in ${ATTRIBUTION_CSV}. Pass the corpus file (docs/content-sources.md).`);
  }
  if (row.attribution !== item.attribution) throw new Error(`sentence-builder #${item.id} attribution differs from the corpus`);
  provenance.push({ type: "sentence-builder", key: item.id, spanish: row.spanish, english: row.english, attribution: row.attribution, license: "CC BY 2.0 France", modified: false });
}

const flashcardPairs = {};
for (const card of FLASHCARD_VERBS) {
  const restored = RESTORED_FLASHCARD_PAIRS[card.spanish];
  if (restored && (CURATED_FLASHCARD_OVERRIDES[card.spanish] || PINNED_CORPUS_PAIRS[`flashcard:${card.spanish}`])) {
    throw new Error(`flashcard ${card.spanish} is restored but still has a superseded override or pin; remove it`);
  }
  const override = restored ?? CURATED_FLASHCARD_OVERRIDES[card.spanish];
  const pair = override
    ? curatedPair(override)
    : selectCorpusPair(`flashcard ${card.spanish}`, `flashcard:${card.spanish}`, card.spanish);
  flashcardPairs[card.spanish] = { example: pair.spanish, exampleEnglish: pair.english };
  provenance.push({ type: "flashcard", key: card.spanish, ...pair });
}

const quizTs = `// Generated by scripts/build-sourced-content.mjs. Do not edit by hand.\n` +
`// Source and licensing details: docs/content-sources.md and docs/content-attribution.csv.\n\n` +
`type SourcedPair = { spanish: string; english: string };\n` +
`type SourceableQuestion = { id: number; answer: string; before: string; after: string; explanation: string; translation: string; inWord?: boolean };\n\n` +
`export const SOURCED_QUIZ_PAIRS: Record<number, SourcedPair> = ${JSON.stringify(quizPairs, null, 2)};\n\n` +
`// An item's seed explanation describes the seed sentence, so it is kept only when\n` +
`// that sentence is the one shown. Otherwise the item's entry in\n` +
`// app/explanations-<topic>.ts supplies it (app/item-explanation.ts).\n` +
`function sentenceKey(sentence: string): string {\n` +
`  return sentence.normalize("NFC").toLocaleLowerCase("es").replace(/[^\\p{L}\\p{N}]+/gu, " ").trim();\n` +
`}\n\n` +
`export function applySourcedQuestionPair<T extends SourceableQuestion>(question: T): T {\n` +
`  const pair = SOURCED_QUIZ_PAIRS[question.id];\n` +
`  if (!pair) throw new Error(\`Missing sourced sentence pair for question \${question.id}\`);\n` +
`  // A blank inside a word: the sentence is before + answer + after, kept exactly as written.\n` +
`  if (question.inWord) {\n` +
`    if (\`\${question.before}\${question.answer}\${question.after}\`.normalize("NFC") !== pair.spanish.normalize("NFC")) {\n` +
`      throw new Error(\`Sentence pair for question \${question.id} does not match its in-word blank\`);\n` +
`    }\n` +
`    return { ...question, translation: pair.english };\n` +
`  }\n` +
`  // The item's own sentence: keep its blank position and explanation. Searching\n` +
`  // for the answer would match an earlier, unrelated "La" in "¿La sopa? ... la come".\n` +
`  if (sentenceKey(\`\${question.before} \${question.answer} \${question.after}\`) === sentenceKey(pair.spanish)) {\n` +
`    return { ...question, before: question.before.trimEnd(), after: question.after.trimStart(), translation: pair.english };\n` +
`  }\n` +
`  const escaped = question.answer.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&");\n` +
`  const match = new RegExp(\`(?<!\\\\p{L})\${escaped}(?!\\\\p{L})\`, "iu").exec(pair.spanish);\n` +
`  if (!match) throw new Error(\`Sourced sentence for question \${question.id} lacks answer \${question.answer}\`);\n` +
`  return {\n` +
`    ...question,\n` +
`    before: pair.spanish.slice(0, match.index).trimEnd(),\n` +
`    after: pair.spanish.slice(match.index + match[0].length).trimStart(),\n` +
`    explanation: "",\n` +
`    translation: pair.english,\n` +
`  };\n` +
`}\n`;

const flashcardTs = `// Generated by scripts/build-sourced-content.mjs. Do not edit by hand.\n` +
`// Source and licensing details: docs/content-sources.md and docs/content-attribution.csv.\n\n` +
`export const SOURCED_FLASHCARD_PAIRS: Record<string, { example: string; exampleEnglish: string }> = ${JSON.stringify(flashcardPairs, null, 2)};\n`;

const csvField = (value) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
const csv = [
  ["type", "key", "spanish", "english", "license", "attribution", "modified"],
  ...provenance.map((item) => [item.type, item.key, item.spanish, item.english, item.license, item.attribution, item.modified]),
].map((row) => row.map(csvField).join(",")).join("\n") + "\n";

const outputs = [
  ["app/sourced-quiz-content.ts", quizTs],
  ["app/sourced-flashcard-content.ts", flashcardTs],
  [ATTRIBUTION_CSV, csv],
  ["public/content-attribution.csv", csv],
];
if (checkOnly) {
  const stale = [];
  for (const [path, content] of outputs) {
    if (await readFile(resolve(path), "utf8").catch(() => null) !== content) stale.push(path);
  }
  if (stale.length) {
    console.error(`Generated files do not match their sources: ${stale.join(", ")}.\nRun: node --experimental-strip-types scripts/build-sourced-content.mjs`);
    process.exit(1);
  }
  console.log(`Generated files match their sources (${Object.keys(quizPairs).length} quiz pairs, ${SENTENCE_BUILDER_ITEMS.length} Sentence Builder pairs and ${Object.keys(flashcardPairs).length} flashcard pairs).`);
  process.exit(0);
}
for (const [path, content] of outputs) await writeFile(resolve(path), content);
console.log(`Wrote ${Object.keys(quizPairs).length} quiz pairs, ${SENTENCE_BUILDER_ITEMS.length} Sentence Builder pairs and ${Object.keys(flashcardPairs).length} flashcard pairs.`);
