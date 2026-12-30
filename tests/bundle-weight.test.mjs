import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

// Issue #145: pages that do not play a quiz must not download the question banks. The banks reach the
// browser through static imports, so the modules every page loads (the layout's client components and the
// site header) must not reach them. The Board and the menu drawer load on demand instead.
const appDir = join(dirname(fileURLToPath(import.meta.url)), "..", "app");

const staticImports = (file) => {
  const source = readFileSync(file, "utf8");
  const found = [];
  for (const match of source.matchAll(/(?:^|\n)\s*(?:import|export)\s+(?!type\s)[^;]*?from\s+"(\.[^"]+)"/g)) found.push(match[1]);
  for (const match of source.matchAll(/(?:^|\n)\s*import\s+"(\.[^"]+)"/g)) found.push(match[1]);
  return found;
};

const resolveModule = (from, specifier) => {
  const base = normalize(join(dirname(from), specifier));
  return [base, `${base}.ts`, `${base}.tsx`].find((candidate) => /\.tsx?$/.test(candidate) && existsSync(candidate));
};

const reachable = (entries) => {
  const seen = new Map(entries.map((entry) => [entry, null]));
  const queue = [...entries];
  while (queue.length) {
    const file = queue.shift();
    for (const specifier of staticImports(file)) {
      const target = resolveModule(file, specifier);
      if (target && !seen.has(target)) {
        seen.set(target, file);
        queue.push(target);
      }
    }
  }
  return seen;
};

const EVERY_PAGE = [
  "board-gate.tsx", "site-header.tsx", "stored-data-upgrade.tsx", "test-mode.tsx", "analytics-scripts.tsx",
  "consent-banner.tsx", "consent-settings-button.tsx", "site-footer.tsx",
].map((name) => join(appDir, name));

// Generated sentence tables: one per quiz in sourced-pairs/, and the all-quizzes file that joins them.
const isSentenceTable = (file) => basename(dirname(file)) === "sourced-pairs" || basename(file) === "sourced-quiz-content.ts";
const isQuizBankModule = (file) => basename(dirname(file)) === "quiz-banks";

const isBank = (file) => {
  const name = basename(file);
  // stored-data.ts is backup and restore code, not a bank.
  return name === "quiz-config.ts" || (/-data\.ts$/.test(name) && name !== "stored-data.ts");
};

test("modules loaded on every page do not reach a question bank", () => {
  const modules = reachable(EVERY_PAGE);
  const banks = [...modules.keys()].filter((file) => isBank(file) || isSentenceTable(file) || isQuizBankModule(file));
  const chains = banks.map((bank) => {
    const chain = [];
    for (let file = bank; file; file = modules.get(file)) chain.push(basename(file));
    return chain.join(" <- ");
  });
  assert.deepEqual(chains, []);
});

test("the Board and the menu drawer load on demand", () => {
  assert.match(readFileSync(join(appDir, "board-gate.tsx"), "utf8"), /lazy\(\(\) => import\("\.\/quiz-selector"\)\)/);
  assert.match(readFileSync(join(appDir, "site-header.tsx"), "utf8"), /import\("\.\/drawer"\)/);
  const layout = readFileSync(join(appDir, "layout.tsx"), "utf8");
  assert.doesNotMatch(layout, /from "\.\/quiz-selector"/);
});

test("the activity registry and stored data read quiz metadata, not the banks", () => {
  for (const name of ["activity-registry.ts", "stored-data.ts", "notebook.ts"]) {
    assert.doesNotMatch(readFileSync(join(appDir, name), "utf8"), /from "\.\/quiz-config(\.ts)?"/, name);
  }
});

// Each quiz route downloads its own question bank and no other (issue #145).
const QUIZ_ROUTES = {
  gustar: "quiz-data.ts",
  "ser-vs-estar": "ser-estar-data.ts",
  "preterite-vs-imperfect": "preterite-imperfect-data.ts",
  "por-vs-para": "por-para-data.ts",
  "object-pronouns": "object-pronouns-data.ts",
  "saber-vs-conocer": "saber-conocer-data.ts",
  "reflexive-verbs": "reflexive-verbs-data.ts",
  "present-perfect": "present-perfect-data.ts",
  "present-continuous": "present-continuous-data.ts",
  conditionals: "conditionals-data.ts",
  "missing-letters": "missing-letters-data.ts",
};

for (const [route, dataFile] of Object.entries(QUIZ_ROUTES)) {
  test(`/${route} loads its own question bank and no other`, () => {
    const wrapper = join(appDir, route, "quiz-with-bank.tsx");
    assert.ok(existsSync(wrapper), `${route} needs a quiz-with-bank.tsx`);
    const banks = [...reachable([wrapper, ...EVERY_PAGE]).keys()].filter(isBank).map((file) => basename(file));
    assert.deepEqual(banks, [dataFile]);
    // Its own bank module and its own sentence table, and nothing from another quiz.
    const own = basename(dataFile) === "quiz-data.ts" ? "gustar.ts" : dataFile.replace(/-data\.ts$/, ".ts");
    const modules = [...reachable([wrapper, ...EVERY_PAGE]).keys()];
    assert.deepEqual(modules.filter(isQuizBankModule).map((file) => basename(file)), [own]);
    assert.deepEqual(modules.filter((file) => basename(dirname(file)) === "sourced-pairs").map((file) => basename(file)), [own]);
    assert.ok(!modules.some((file) => basename(file) === "sourced-quiz-content.ts"));
    const page = readFileSync(join(appDir, route, "page.tsx"), "utf8");
    assert.match(page, /from "\.\/quiz-with-bank"/);
    assert.doesNotMatch(page, /from "\.\.\/quiz-page"/);
  });
}
