# 0024. Missing Letters: spelling blanks inside a word, typed answers strict

- Status: Accepted
- Date: 2026-12-28
- Source: roadmap #25 (Cycle 7), owner answers of 2026-12-28 (about 150 words, up to two hard letters, public word list, original examples)

## Context

Every other quiz hides a whole word or phrase, so its sentence is `before`, a
space, the answer, a space, `after`. Spelling practice hides letters inside a
word, with no space on either side. The shared sentence code trims and adds
spaces, capitalises an answer that opens a sentence, and the content generator
looks for the answer as a whole word, so none of it fits a blank in a word.

## Decision

- **Scope.** Spelling of letters that the sound does not settle: written
  accents, b or v, g or j, silent h, ll or y, c, z, qu and x, rr and ñ. Each
  item is one word with one blank of one or two letters that touch, in an
  original sentence. About 150 items, from A2 to B1.
- **Identity.** Activity id and slug `missing-letters`, chip label
  `Missing letters: <group>`, question ids 12001 to 12150. The seven groups
  are permanent: accents, b-v, g-j, silent-h, ll-y, c-z-qu-x, rr-and-ntilde.
- **In-word blanks.** A question may set `inWord`. Its sentence is exactly
  `before + answer + after`, and `sentenceParts` returns the three parts
  untouched. The generator and `applySourcedQuestionPair` compare the whole
  sentence with its pair instead of searching for the answer as a word.
- **Typed answers are strict.** The answer is exactly the missing letters, so
  an accent counts: ó is right, o is wrong. Matching ignores letter case only.
  Choice mode shows the right letters and one wrong spelling.
- **Options.** Two per item. The wrong spelling is never a real Spanish word
  in that sentence (project rule 13), and no item is built on a pair such as
  pero and perro, caro and carro, año and ano, pollo and poyo, callo and cayo,
  valla and vaya, tubo and tuvo.
- **Explanations.** Each names the rule that decides the letters, or says the
  spelling is learned with the word where no rule exists. They need no cue,
  because the word the blank sits in is the cue and the sentence shows only
  part of it (`explanationNeedsCue: false`).
- **Content.** Every sentence is original project content (CC BY 4.0). Nothing
  comes from the corpus, so no new attribution beyond the manifest rows.

## Consequences

- A later spelling or word-building activity can reuse `inWord` and does not
  need its own sentence code.
- Strict accents mean a learner without a Spanish keyboard relies on the accent
  keys under the answer box. Test mode prefills the answer, so a tester needs
  no keyboard.
- `tests/missing-letters-data.test.mjs` enforces the sizes, the one or two
  contiguous letters, the whole-sentence match, the wrong spellings and the
  strict typing.
