import test from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { readView, resultsUrl, pageNumbers, savedJobs } from "../lib/job-results.ts";

async function requestFor(params) {
  let request;
  const db = createClient("https://test.invalid", "fixture", {
    auth: { persistSession: false },
    global: { fetch: async (url, options) => {
      request = { query: new URL(url).searchParams, headers: new Headers(options.headers) };
      return Response.json([], { headers: { "Content-Range": "*/41" } });
    } },
  });
  const { count } = await savedJobs(db, "owner", readView(params));
  assert.equal(count, 41);
  assert.equal(request.headers.get("prefer"), "count=exact");
  assert.equal(request.query.get("user_id"), "eq.owner");
  assert.equal(request.query.get("limit"), "20");
  return request.query;
}

test("all matches use descending scores, stable ties and safe defaults", async () => {
  const query = await requestFor({ page: "-1", sort: "invalid", match: ["low"], q: " " });
  assert.equal(query.get("offset"), "0");
  assert.equal(query.get("order"), "match_score.desc.nullslast,found_at.desc,id.asc");
  assert.equal(query.has("match_score"), false);
  assert.equal(query.has("or"), false);
});

test("high includes 70, low ends at 69, dates sort both ways", async () => {
  const high = await requestFor({ page: "3", match: "high", sort: "newest" });
  assert.equal(high.get("offset"), "40");
  assert.equal(high.get("match_score"), "gte.70");
  assert.equal(high.get("order"), "found_at.desc,id.asc");
  const low = await requestFor({ match: "low", sort: "oldest" });
  assert.equal(low.get("match_score"), "lt.70");
  assert.equal(low.get("order"), "found_at.asc,id.asc");
});

test("case-insensitive literal company or title search quotes punctuation", async () => {
  const query = await requestFor({ q: ' C++ (R&D), "A.B" ' });
  const literal = JSON.stringify('C\\+\\+ \\(R&D\\), "A\\.B"');
  assert.equal(query.get("or"), "(company.imatch." + literal + ",title.imatch." + literal + ")");
});

test("links preserve the query, reset paging and bound the page window", () => {
  const view = readView({ q: "A&B", match: "high", sort: "newest", page: "99" });
  assert.equal(resultsUrl(view), "/find-jobs?q=A%26B&match=high&sort=newest");
  assert.equal(resultsUrl(view, 3), resultsUrl(view) + "&page=3");
  assert.deepEqual(pageNumbers(1, 2), [1, 2]);
  assert.deepEqual(pageNumbers(8, 20), [1, 7, 8, 9, 20]);
  assert.deepEqual(pageNumbers(20, 20), [1, 18, 19, 20]);
});
