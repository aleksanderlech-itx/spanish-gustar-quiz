import assert from "node:assert/strict";
import test from "node:test";

const { bannerMode, parseCloses, TENSE_LADDER_CLOSES_KEY } = await import("../app/tense-ladder-banner-state.ts");
const { BACKUP_KEYS } = await import("../app/stored-data.ts");

test("first visit shows the full card", () => {
  assert.equal(bannerMode(0, false), "full");
});

test("closing it hides it for the rest of that visit, then the strip shows on the next visit", () => {
  assert.equal(bannerMode(1, true), "hidden");
  assert.equal(bannerMode(1, false), "small");
});

test("closing the strip hides the banner for good", () => {
  assert.equal(bannerMode(2, true), "hidden");
  assert.equal(bannerMode(2, false), "hidden");
  assert.equal(bannerMode(7, false), "hidden");
});

test("a bad stored count counts as no closes", () => {
  for (const raw of [null, "", "abc", "-1", "1.5", "NaN"]) assert.equal(parseCloses(raw), 0, String(raw));
  assert.equal(parseCloses("2"), 2);
});

test("the close count is a screen flag, kept out of backup like the tutorial flags", () => {
  assert.equal(BACKUP_KEYS.some((spec) => spec.key === TENSE_LADDER_CLOSES_KEY), false);
});
