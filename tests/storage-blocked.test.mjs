import assert from "node:assert/strict";
import test from "node:test";

// localStorage that throws on every call, as with cookies blocked or some private modes.
const blocked = () => { throw new Error("SecurityError"); };
globalThis.window = { localStorage: { getItem: blocked, setItem: blocked, removeItem: blocked }, location: { search: "" } };

const { readJson, writeJson } = await import("../app/storage.ts");
const { updateStoredProgress } = await import("../app/stored-progress.ts");
const { validHistory } = await import("../app/quiz-logic.ts");

const isArray = (value) => Array.isArray(value);

test("readJson and writeJson never throw when storage is blocked", () => {
  assert.deepEqual(readJson("k", isArray, []), []);
  assert.equal(writeJson("k", [1]), false);
});

test("a blocked write still returns the updated value and reports the failure", () => {
  let failed = false;
  const next = updateStoredProgress("k", () => [], (stored) => [...stored, 1], () => { failed = true; });
  assert.deepEqual(next, [1]);
  assert.equal(failed, true);
});

test("the streak, completion and board writes survive blocked storage", async () => {
  const { recordActivityToday } = await import("../app/streak.ts");
  const { markQuizCompleted } = await import("../app/quiz-completion.ts");
  const { moveFinishedToShelf } = await import("../app/board-state.ts");
  assert.doesNotThrow(() => recordActivityToday("gustar"));
  assert.doesNotThrow(() => markQuizCompleted("gustar"));
  assert.doesNotThrow(() => moveFinishedToShelf("gustar"));
});

test("readJson falls back on invalid JSON and on a value the guard rejects", () => {
  const store = new Map([["bad", "{not json"], ["object", '{"a":1}'], ["ok", "[1]"]]);
  globalThis.window = { localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) }, location: { search: "" } };
  assert.deepEqual(readJson("bad", isArray, []), []);
  assert.deepEqual(readJson("object", isArray, []), []);
  assert.deepEqual(readJson("missing", isArray, []), []);
  assert.deepEqual(readJson("ok", isArray, []), [1]);
});

test("validHistory drops entries that are not rounds", () => {
  const good = { date: "2026-12-01T00:00:00Z", score: 1, percent: 100, questionIds: [1], answers: ["a"], missedIds: [] };
  assert.deepEqual(validHistory([good, null, 5, { a: 1 }, { ...good, questionIds: "x" }]), [good]);
  assert.deepEqual(validHistory({ a: 1 }), []);
});
