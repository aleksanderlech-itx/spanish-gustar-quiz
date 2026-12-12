import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

// Issue #143. Regular rounds and mistake retries share app/round-question.tsx, so both are covered.

test("answer feedback is announced through a status region that is always on the page", async () => {
  const source = await read("app/round-question.tsx");
  // Rendered before the answer, so the text change is announced, not a newly inserted region.
  assert.match(source, /<p className="sr-only" role="status">\s*\{isSubmitted \?/);
  assert.match(source, /\$\{wasSkipped \? "Skipped" : "Not quite"\}\. The answer is \$\{question\.answer\}/);
});

test("after an answer, focus moves to the Next button so Enter advances", async () => {
  const source = await read("app/round-question.tsx");
  assert.match(source, /const focusNext = \(\) => window\.requestAnimationFrame\(\(\) => nextRef\.current\?\.focus\(/);
  // Both ways of answering call it.
  assert.equal((source.match(/onCommit\((?:choice|typed)\);\n\s*focusNext\(\);/g) ?? []).length, 2);
  assert.match(source, /<button ref=\{nextRef\} type="button" className="primary round-next"/);
});

test("the chart overlay is a native modal dialog with no second <main>", async () => {
  const source = await read("app/round-question.tsx");
  assert.match(source, /<dialog ref=\{chartRef\} className="round-chart-overlay"/);
  assert.match(source, /chartRef\.current\?\.showModal\(\)/);
  assert.doesNotMatch(source, /role="dialog"/);
  const chart = await read("app/verb-chart.tsx");
  assert.match(chart, /const Root = onClose \? "div" : "main";/);
  assert.doesNotMatch(chart, /<main /);
});

test("the round footer is pinned to the bottom of the screen in every round (#96)", async () => {
  const css = await read("app/round.css");
  assert.match(css, /\.round-footer \{[^}]*position: sticky;[^}]*bottom: 0;/s);
  // Sentence Builder and mistake retries use the same footer class.
  assert.match(await read("app/sentence-builder-round.tsx"), /<footer className="round-footer">/);
});

// Issue #104: review answered questions in the same round, read-only.

test("regular rounds and mistake retries pass the question shown and the one being answered", async () => {
  for (const path of ["app/round.tsx", "app/mistakes-activity.tsx"]) {
    const source = await read(path);
    assert.match(source, /index=\{shown\}\s*currentIndex=\{index\}/, path);
    assert.match(source, /picked=\{answers\[shown\]\}\s*isSubmitted=\{submitted\[shown\]\}/, path);
    assert.match(source, /onReview=\{\(i\) => setReviewIndex\(i < index \? i : null\)\}/, path);
  }
});

test("a reviewed question is read-only and the footer leads back to the current one", async () => {
  const source = await read("app/round-question.tsx");
  assert.match(source, /const reviewing = index < currentIndex;/);
  // Every past question is submitted, so its options, input and accent keys are disabled and Stuck? is hidden.
  assert.match(source, /\? `Back to question \$\{currentIndex \+ 1\}`/);
  assert.match(source, /aria-label="Previous question" disabled=\{index === 0\}/);
  assert.match(source, /\{reviewing \? \(\s*<button type="button" className="secondary round-review-arrow" aria-label="Next question"/);
  assert.match(source, /`Skipped: \$\{question\.answer\}`/);
  // Arrow keys never fire while typing in the input or inside a dialog.
  assert.match(source, /closest\("input, textarea, dialog"\)/);
});

// Issue #186: the same review in Sentence Builder, which has its own view.

test("Sentence Builder reviews earlier sentences read-only and keeps the one being built", async () => {
  const source = await read("app/sentence-builder-round.tsx");
  assert.match(source, /const reviewing = reviewIndex !== null && reviewIndex < index;/);
  // The pool, Undo, Reset and Backspace are off while reviewing; the line shows the stored answer as plain text.
  assert.match(source, /\{!reviewing && !checked && \(\s*<div className="sb-pool"/);
  assert.match(source, /\{!reviewing && !checked && \(\s*<div className="sb-tools">/);
  assert.match(source, /event\.key === "Backspace" && !checked && !reviewing/);
  assert.match(source, /<span key=\{position\} className=\{`sb-token sb-token-placed sb-token-review/);
  assert.match(source, /: "Skipped"\}/);
  // Back leads to the sentence being built; its placed words are separate state, so they survive.
  assert.match(source, />Back to sentence \{index \+ 1\}</);
  assert.match(source, /aria-label="Previous sentence" disabled=\{shownIndex === 0\}/);
});
