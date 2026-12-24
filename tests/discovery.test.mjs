import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { resolveLocation, searchJobs } from "../lib/adzuna.ts";

registerHooks({
  resolve(name, ctx, next) {
    if (name === "next/cache") return next("data:text/javascript,export function revalidateTag(tag) { globalThis.discoveryTag = tag; }");
    if (name === "@/lib/supabase-server") return next("data:text/javascript,export const createSupabaseServer=async()=>globalThis.db");
    if (name === "@/lib/posthog-server") return next("data:text/javascript,export const captureServerEvent=async e=>globalThis.events.push(e.event)");
    if (name.startsWith("@/")) return next(new URL("../" + name.slice(2) + ".ts", import.meta.url).href);
    if (name === "./job-scoring") return next("./job-scoring.ts");
    return next(name);
  },
});
const { POST } = await import("../app/api/agent/find/route.ts");
Object.assign(process.env, { ADZUNA_APP_ID: "test", ADZUNA_APP_KEY: "test", OPENAI_API_KEY: "test" });
const job = { title: "Engineer", description: "JS", redirect_url: "https://www.adzuna.com/jobs/1" };
const score = { match_reason: "JS fits", matched_skills: ["JS"], missing_skills: [] };
const submit = (owner = "me", jobTitle = "Engineer") => POST(new Request("http://localhost/api/agent/find", {
  method: "POST", headers: { "X-Profile-Owner": owner }, body: JSON.stringify({ jobTitle }),
}));

test("location overrides, omission, safe URLs, duplicate IDs and absent companies", async t => {
  assert.deepEqual(resolveLocation("London, Canada"), { country: "ca", where: "London" });
  assert.equal(resolveLocation("Pune").country, "in");
  assert.equal(resolveLocation("London").country, "gb");
  assert.equal(resolveLocation("Sydney").country, "au");
  t.mock.method(globalThis, "fetch", async url => {
    const params = new URL(url).searchParams;
    assert.equal(params.has("where"), false);
    assert.equal(params.get("category"), "it-jobs");
    assert.equal(params.get("results_per_page"), "10");
    return Response.json({ results: [{ ...job, id: 1, company: {} }, { ...job, id: "1" },
      { ...job, id: "2", redirect_url: "javascript:bad" }] });
  });
  const result = await searchJobs("Engineer", "");
  assert.equal(result.found, 2);
  assert.equal(result.jobs.length, 1);
  assert.equal(result.jobs[0].company, "Company undisclosed");
});

function fixture() {
  globalThis.events = [];
  const rows = { profiles: [], agent_runs: [], agent_run_jobs: [], jobs: [], agent_logs: [] };
  globalThis.db = {
    auth: { getUser: async () => ({ data: { user: { id: "me" } } }) },
    from(table) {
      return {
        select() { return this; }, eq() { return this; },
        insert(row) { rows[table].push(row); return this; },
        update(row) { Object.assign(rows[table][0], row); return this; },
        upsert(row, options) {
          assert.equal(options.onConflict, "user_id,provider,external_job_id");
          rows.jobs.push(row);
          this.id = row.external_job_id;
          return this;
        },
        single() { return { data: table === "profiles" ? { skills: ["JS"] } : { id: this.id ?? "run" } }; },
      };
    },
  };
  return rows;
}

test("owner and input checks precede discovery", async () => {
  const rows = fixture();
  assert.equal((await submit("other")).status, 401);
  assert.equal((await submit("me", " ")).status, 400);
  assert.equal(rows.agent_runs.length, 0);
});

test("batch scoring retries invalid scores once and preserves partial history", async t => {
  const rows = fixture();
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (String(url).includes("adzuna.com")) return Response.json({ results: ["1","2","3"].map(id => ({ ...job, id })) });
    const { jobs } = JSON.parse(JSON.parse(init.body).messages[1].content);
    calls.push(jobs.length);
    const scores = jobs.map(({ id }) => ({ ...score, id, match_score: id === "1" ? 70 : id === "2" && jobs.length === 1 ? 45 : 101 }));
    return Response.json({ choices: [{ finish_reason: "stop", message: { role: "assistant", content: JSON.stringify({ scores }) } }] });
  });
  const result = await (await submit()).json();
  assert.deepEqual(calls, [3,1,1]);
  assert.equal(result.saved, 2);
  assert.equal(globalThis.discoveryTag, "analytics:me");
  assert.equal(result.strong, 1);
  assert.equal(result.warning, true);
  assert.equal(rows.agent_runs[0].jobs_found, 3);
  assert.equal(rows.agent_runs[0].status, "completed");
  assert.deepEqual(rows.agent_run_jobs.map(r => r.match_score_at_discovery), [70,45]);
  assert.ok(rows.jobs.every(r => r.user_id === "me" && !("found_at" in r || "company_research" in r)));
  assert.deepEqual(globalThis.events, ["job_search_started","job_found","job_found"]);
});

test("quota failure closes run and empty search skips scoring", async t => {
  let rows = fixture();
  let empty = false;
  t.mock.method(globalThis, "fetch", async url => String(url).includes("adzuna.com")
    ? Response.json({ results: empty ? [] : [{ ...job, id: "1" }] })
    : Response.json({ error: { message: "quota" } }, { status: 429 }));
  assert.equal((await submit()).status, 502);
  assert.equal(rows.agent_runs[0].status, "failed");
  assert.equal(rows.agent_logs.length, 1);
  assert.equal(rows.jobs.length, 0);
  empty = true;
  rows = fixture();
  assert.equal((await submit()).status, 200);
  assert.equal(rows.agent_runs[0].status, "completed");
});

test("duplicate submissions are blocked while a search is pending", async t => {
  fixture();
  const started = Promise.withResolvers();
  const finish = Promise.withResolvers();
  t.mock.method(globalThis, "fetch", async () => {
    started.resolve();
    return finish.promise;
  });
  const first = submit();
  await started.promise;
  assert.equal((await submit()).status, 409);
  finish.resolve(Response.json({ results: [] }));
  assert.equal((await first).status, 200);
});

test("a failed write keeps other matches and their history", async t => {
  const rows = fixture();
  const original = globalThis.db.from;
  globalThis.db.from = table => {
    const query = original(table);
    const upsert = query.upsert;
    query.upsert = function(row, options) {
      if (row.external_job_id === "2") {
        this.single = () => ({ error: true });
        return this;
      }
      return upsert.call(this, row, options);
    };
    return query;
  };
  t.mock.method(globalThis, "fetch", async url => {
    if (String(url).includes("adzuna.com")) return Response.json({ results: ["1","2"].map(id => ({ ...job, id })) });
    const scores = ["1","2"].map(id => ({ ...score, id, match_score: 80 }));
    return Response.json({ choices: [{ finish_reason: "stop", message: { role: "assistant", content: JSON.stringify({ scores }) } }] });
  });
  const result = await (await submit()).json();
  assert.equal(result.saved, 1);
  assert.match(result.message, /1 could not be saved/);
  assert.equal(rows.agent_run_jobs.length, 1);
  assert.equal(rows.agent_logs[0].level, "warning");
});
