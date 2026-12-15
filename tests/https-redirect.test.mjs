import assert from "node:assert/strict";
import test from "node:test";
import { httpsRedirect } from "../worker/https-redirect.ts";

test("http on the production host redirects permanently to https, keeping path and query", () => {
  const response = httpsRedirect(new Request("http://spanish-quizz.es/gustar?play=1"));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), "https://spanish-quizz.es/gustar?play=1");
});

test("https, previews and local hosts are not redirected", () => {
  assert.equal(httpsRedirect(new Request("https://spanish-quizz.es/")), null);
  assert.equal(httpsRedirect(new Request("http://localhost:5173/")), null);
  assert.equal(httpsRedirect(new Request("http://spanish-gustar-quiz-pr-1.aleksanderlech.workers.dev/")), null);
});
