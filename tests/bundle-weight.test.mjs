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

const isBank = (file) => {
  const name = basename(file);
  // stored-data.ts is backup and restore code, not a bank.
  return name === "quiz-config.ts" || name === "chart-blocks.ts" || (/-data\.ts$/.test(name) && name !== "stored-data.ts");
};

test("modules loaded on every page do not reach a question bank", () => {
  const modules = reachable(EVERY_PAGE);
  const banks = [...modules.keys()].filter(isBank);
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
