import test from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { loadDashboardActivity } from "../lib/dashboard-activity.ts";

const run = (id, count, time) => ({
  id, jobs_found: count, job_title_searched: "Developer", completed_at: time,
});
const research = (id, time) => ({ id, company: "Example", researched_at: time });

async function load(runs = [], jobs = []) {
  const queries = {};
  const db = createClient("https://test.invalid", "fixture", {
    auth: { persistSession: false },
    global: { fetch: async url => {
      const { pathname, searchParams } = new URL(url);
      const table = pathname.split("/").at(-1);
      queries[table] = searchParams;
      const data = table === "jobs" ? jobs : runs;
      return data === null ? new Response(null, { status: 403 }) : Response.json(data);
    } },
  });
  const feed = await loadDashboardActivity(db, "viewer");
  return { feed, queries };
}

test("activity queries are bounded, owner scoped and ordered by the actual event time", async () => {
  const { feed, queries: { agent_runs, jobs } } = await load();
  assert.deepEqual(feed, { entries: [], incomplete: false });
  for (const query of [agent_runs, jobs]) {
    assert.equal(query.get("user_id"), "eq.viewer");
    assert.equal(query.get("limit"), "5");
  }
  assert.equal(agent_runs.get("status"), "eq.completed");
  assert.equal(agent_runs.get("completed_at"), "not.is.null");
  assert.equal(agent_runs.get("order"), "completed_at.desc,id.asc");
  assert.equal(jobs.get("company_research->>researchedAt"), "not.is.null");
  assert.equal(jobs.get("order"), "company_research->>researchedAt.desc,id.asc");
  assert.equal(jobs.get("select"), "id,company,researched_at:company_research->>researchedAt");
});

test("merge across time zones, limit to five and keep duplicate labels distinct", async () => {
  const { feed } = await load([
    run("a", 1, "2026-12-24T13:30:00+05:30"),
    run("b", 0, "2026-12-24T07:00:00Z"),
    run("c", 10, "2026-12-24T06:00:00Z"),
    run("d", 4, "2026-12-24T04:00:00Z"),
  ], [
    research("a", "2026-12-24T09:00:00.000Z"),
    research("b", "2026-12-24T06:00:00.000Z"),
  ]);
  assert.deepEqual(feed.entries.map(item => item.id), ["research-a", "search-a", "search-b", "research-b", "search-c"]);
  assert.deepEqual(feed.entries.map(item => item.label), [
    "Researched Example", "Found 1 job for Developer", "Found 0 jobs for Developer",
    "Researched Example", "Found 10 jobs for Developer",
  ]);
});

test("retain available activity on partial failure and distinguish errors from empty history", async () => {
  const partial = await load(null, [research("a", "invalid"), research("b", "2026-12-24T09:00:00Z")]);
  assert.equal(partial.feed.incomplete, true);
  assert.deepEqual(partial.feed.entries.map(entry => entry.id), ["research-b"]);
  assert.deepEqual((await load(null, null)).feed, { entries: [], incomplete: true });
});
