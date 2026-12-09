import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

// Decision 0018: every padding uses a spacing token from the 4px scale in app/tokens.css.
const appDir = new URL("../app/", import.meta.url);
const stylesheets = readdirSync(appDir).filter((file) => file.endsWith(".css"));

test("the spacing scale is defined once, in tokens.css", () => {
  const tokens = readFileSync(new URL("tokens.css", appDir), "utf8");
  for (const [name, px] of [[1, 4], [2, 8], [3, 12], [4, 16], [5, 20], [6, 24], [8, 32], [10, 40], [12, 48], [16, 64]]) {
    assert.match(tokens, new RegExp(`--space-${name}: ${px}px;`), `--space-${name}`);
  }
  for (const file of stylesheets.filter((name) => name !== "tokens.css")) {
    assert.doesNotMatch(readFileSync(new URL(file, appDir), "utf8"), /--space-\d+:/, file);
  }
});

test("no padding uses a literal pixel value", () => {
  for (const file of stylesheets) {
    const css = readFileSync(new URL(file, appDir), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    // 0px is allowed: a calc() fallback needs a unit, and zero is not a spacing value.
    const literal = css.match(/\bpadding(?:-[a-z-]+)?:[^;}]*\b(?:[1-9]\d*|0\.\d+)(?:\.\d+)?px/g) ?? [];
    assert.deepEqual(literal, [], file);
  }
});

test("the layered override stylesheets are gone", () => {
  for (const file of ["globals.css", "issue-5-design.css", "quiz-layout-fix.css", "editorial-polish.css"]) {
    assert.ok(!stylesheets.includes(file), file);
  }
  const layout = readFileSync(new URL("layout.tsx", appDir), "utf8");
  for (const file of stylesheets.filter((name) => !name.endsWith(".module.css"))) {
    assert.match(layout, new RegExp(`import "\\./${file.replace(".", "\\.")}";`), `${file} is imported by the layout`);
  }
});
