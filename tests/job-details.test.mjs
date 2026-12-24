import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { loadJob, postingUrl, dateFound } from "../lib/job-details.ts";
import { readView, resultsUrl } from "../lib/job-results.ts";

const id = "12345678-1234-4000-8000-000000000001";

test("details require a valid ID and scope the query to the viewer", async () => {
  let calls = 0;
  const db = createClient("https://test.invalid", "fixture", {
    auth: { persistSession: false },
    global: { fetch: async url => {
      calls++;
      const params = new URL(url).searchParams;
      assert.equal(params.get("user_id"), "eq.viewer");
      assert.equal(params.get("id"), "eq." + id);
      return Response.json([]);
    } },
  });
  assert.deepEqual(await loadJob(db, "viewer", "invalid"), { data: null, error: false });
  assert.equal(calls, 0);
  assert.deepEqual(await loadJob(db, "viewer", id), { data: null, error: false });
  assert.equal(calls, 1);
});

test("return link preserves the filtered list and posting links use supported origins", () => {
  const view = readView({ q: "C++", sort: "oldest", page: "4", match: "high" });
  assert.equal(resultsUrl(view, view.page, id), resultsUrl(view, view.page).replace("jobs", "jobs/" + id));
  for (const suffix of ["com", "ca", "in", "co.uk", "com.au"]) {
    const url = "https://www.adzuna." + suffix + "/jobs/abc";
    assert.equal(postingUrl(url), url);
  }
  for (const bad of [null, "javascript:alert(1)", "https://www.adzuna.com.example.org/"])
    assert.equal(postingUrl(bad), undefined);
});

test("date found displays the elapsed time since discovery", () => {
  const date = "2026-12-24T10:00:00Z";
  assert.equal(dateFound(date, Date.parse(date) + 3600000), "1 hour ago");
  assert.equal(dateFound(date, Date.parse(date) + 2 * 86400000), "2 days ago");
});
