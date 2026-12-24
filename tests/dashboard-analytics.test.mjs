import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { createClient } from "@supabase/supabase-js";
import { dashboardZone } from "../lib/timezone.ts";

registerHooks({
  resolve(name, ctx, next) {
    if (name === "@/lib/timezone") return next(new URL("../lib/timezone.ts", import.meta.url).href, ctx);
    return next(name, ctx);
  },
});
const { queryChart } = await import("../lib/dashboard-analytics.ts");
const now = Date.parse("2026-03-10T18:00:00Z");

function fixture(rows, requests = []) {
  return createClient("https://test.invalid", "fixture", {
    auth: { persistSession: false },
    global: { fetch: async url => {
      const query = new URL(url).searchParams;
      requests.push(query);
      if (!rows) return new Response(null, { status: 403 });
      const offset = Number(query.get("offset"));
      return Response.json(rows.slice(offset, offset + 3), { headers: { "Content-Range": "*/" + rows.length } });
    } },
  });
}

test("score buckets include 100, omit missing and out-of-range scores and page through capped reads", async () => {
  const requests = [];
  const rows = [null, 49, 50, 59, 60, 69, 70, 79, 80, 89, 90, 99, 100, 101].map(match_score => ({
    match_score, stamp: "2026-03-01T00:00:00Z",
  }));
  rows.push({ match_score: 80, stamp: "2026-02-08T23:59:59Z" });
  const data = await queryChart(fixture(rows, requests), "viewer", "scores", "UTC", now);
  assert.deepEqual(data.map(point => point.count), [2, 2, 2, 2, 3]);
  assert.equal(requests.length, 5);
  for (const query of requests) {
    assert.equal(query.get("user_id"), "eq.viewer");
    assert.equal(query.get("select"), "stamp:found_at,match_score");
    assert.equal(query.get("order"), "id.asc");
  }
});

test("jobs include today and 29 prior local dates, even without scores", async () => {
  const rows = ["2026-02-08T18:29:59Z", "2026-02-08T18:30:00Z", "2026-03-09T19:00:00Z",
    "2026-03-10T18:01:00Z"].map(stamp => ({ stamp, match_score: null }));
  const data = await queryChart(fixture(rows), "viewer", "jobs", "Asia/Kolkata", now);
  assert.equal(data.length, 30);
  assert.equal(data[0].count, 1);
  assert.equal(data.at(-1).count, 1);
  assert.equal(data.filter(p => !p.count).length, 28);
});

test("research uses saved timestamps, handles daylight saving and skips invalid records", async () => {
  const requests = [];
  const rows = ["2026-03-04T04:59:59Z", "2026-03-04T05:00:00Z", "2026-03-09T03:59:59Z",
    "2026-03-09T04:00:00Z", null, "invalid"].map(stamp => ({ stamp }));
  const data = await queryChart(fixture(rows, requests), "viewer", "research", "America/New_York", now);
  assert.deepEqual(data.map(p => p.count), [1, 0, 0, 0, 1, 1, 0]);
  assert.equal(requests[0].get("select"), "stamp:company_research->>researchedAt");
  assert.equal(requests[0].get("user_id"), "eq.viewer");
  assert.ok(requests[0].has("company_research->>researchedAt"));
});

test("unavailable and empty data stay distinct and invalid timezone falls back to UTC", async () => {
  assert.equal(dashboardZone("bad/zone"), "UTC");
  assert.equal(dashboardZone(), "UTC");
  for (const kind of ["jobs", "research", "scores"]) {
    const data = await queryChart(fixture([]), "viewer", kind, "UTC", now);
    assert.ok(data.every(point => point.count === 0));
    await assert.rejects(queryChart(fixture(null), "viewer", kind, "UTC", now));
  }
});
