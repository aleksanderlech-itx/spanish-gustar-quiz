import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

// Issue #143. Regular rounds and mistake retries share app/round-question.tsx, so both are covered.

test("answer feedback is announced through a status region that is always on the page", async () => {
  const source = await read("app/round-question.tsx");
  // Rendered before the answer, so the text change is announced, not a newly inserted region.
  assert.match(source, /<p className="sr-only" role="status">\s*\{isSubmitted \?/);
  assert.match(source, /Not quite\. The answer is \$\{question\.answer\}/);
});

test("after an answer, focus moves to the Next button so Enter advances", async () => {
  const source = await read("app/round-question.tsx");
  assert.match(source, /if \(isSubmitted\) nextRef\.current\?\.focus\(/);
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
