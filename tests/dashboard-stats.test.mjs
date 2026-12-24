import test from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { loadDashboardStats } from "../lib/dashboard-stats.ts";

const now = Date.parse("2026-12-24T12:00:00Z");
const week = 7 * 86400000;
const row = (age, score) => ({ found_at: new Date(now - age).toISOString(), match_score: score });

function fixture(rows, researched = 0, failure = "") {
  const requests = [];
  const db = createClient("https://test.invalid", "fixture", {
    auth: { persistSession: false },
    global: { fetch: async (url, options) => {
      const { searchParams, pathname } = new URL(url);
      requests.push({ searchParams, pathname, options });
      if (options.method === failure) return new Response(null, { status: 403 });
      const head = options.method === "HEAD";
      const offset = Number(searchParams.get("offset"));
      const page = rows.slice(offset, offset + 2);
      return new Response(head ? null : JSON.stringify(page), {
        headers: { "Content-Range": "*/" + (head ? researched : rows.length) },
      });
    } },
  });
  return { db, requests };
}

test("scope every query, page past the API cap and use a rolling seven-day window", async () => {
  const { db, requests } = fixture([row(week + 1, 80), row(week, null), row(1, 0), row(0, 90)], 2);
  assert.deepEqual(await loadDashboardStats(db, "viewer", now), {
    total: 4, average: 57, thisWeek: 3, researched: 2, growth: 300, matchChange: -23,
  });
  assert.equal(requests.length, 3);
  for (const { searchParams, pathname, options } of requests) {
    assert.equal(pathname, "/rest/v1/jobs");
    assert.equal(searchParams.get("user_id"), "eq.viewer");
    assert.equal(new Headers(options.headers).get("prefer"), "count=exact");
    if (options.method === "HEAD") {
      assert.equal(searchParams.get("company_research"), "not.is.null");
    } else {
      assert.equal(searchParams.get("select"), "match_score,found_at");
      assert.equal(searchParams.get("order"), "found_at.asc,id.asc");
    }
  }
});

test("empty accounts and unscored jobs have no invented baseline", async () => {
  for (const rows of [[], [row(0, null)]]) {
    assert.deepEqual(await loadDashboardStats(fixture(rows).db, "viewer", now), {
      total: rows.length, thisWeek: rows.length, average: null, researched: 0, growth: null, matchChange: null,
    });
  }
});

test("exclude future timestamps from this week and preserve zero scores", async () => {
  const { db } = fixture([row(week + 1, 0), row(-1, null)]);
  assert.deepEqual(await loadDashboardStats(db, "viewer", now), {
    total: 2, average: 0, thisWeek: 0, researched: 0, growth: 0, matchChange: 0,
  });
});

test("failed reads do not display false zero counts", async () => {
  for (const method of ["GET", "HEAD"])
    assert.equal(await loadDashboardStats(fixture([], 0, method).db, "viewer", now), null);
});
