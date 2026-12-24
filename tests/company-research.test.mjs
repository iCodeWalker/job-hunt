import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { homepage, matchesEmployer, internalPage } from "../lib/company-domain.ts";
import { savedResearch } from "../lib/company-research.ts";

const start = "https://www.adzuna.co.uk/jobs/123";
test("resolve public suffixes without fetching the redirect destination", async () => {
  const calls = [];
  const site = await homepage("Example", start, async url => {
    calls.push(url.href);
    return Response.redirect("https://jobs.example.co.uk/listing");
  });
  assert.deepEqual(calls, [start]);
  assert.equal(site, "https://example.co.uk");
  assert.equal(internalPage("/about?tracking=1", site), site + "/about");
  for (const url of ["https://example.co.uk.evil.org", "http://example.co.uk", "file:///tmp", "https://127.0.0.1", "https://x@example.co.uk"]) {
    assert.equal(internalPage(url, site), null);
  }
});

test("ATS, invalid URLs, unknown employers and identity mismatch", async () => {
  for (const url of ["https://jobs.lever.co/example", "https://boards.greenhouse.io", "https://example.myworkdayjobs.com"])
    assert.equal(await homepage("Example Ltd", start, async () => Response.redirect(url)), "https://www.example.com");
  assert.equal(await homepage("Company undisclosed", start), null);
  assert.equal(await homepage("Example", null), "https://www.example.com");
  assert.equal(matchesEmployer("Example Ltd", "Example"), true);
  assert.equal(matchesEmployer("Example Ltd", "Example Consulting"), false);
});

const owner = "fixture";
const id = "12345678-1234-4000-8000-000000000001";
const full = {
  companyOverview: "Example", techStack: [], culture: [], whyThisRole: "Role",
  yourEdge: ["Skills"], gapsToAddress: ["Practice"], smartQuestions: ["Why?"], interviewPrep: ["Prepare"],
  sources: ["https://example.com/", "https://example.com/team"],
  researchedAt: new Date().toISOString(), researchQuality: "full",
};
test("reject incomplete or unsafe saved results", () => {
  assert.equal(savedResearch({ ...full, sources: ["javascript:alert(1)"] }), null);
  assert.equal(savedResearch({ ...full, yourEdge: [] }), null);
  assert.deepEqual(savedResearch(full), full);
});

test("route protects ownership, caches, confirms signed downgrades and tracks only committed saves", async t => {
  const events = [];
  const writes = [];
  let calls = 0;
  let saved = null;
  let fail = false;
  const db = {
    auth: { getUser: async () => ({ data: { user: { id: owner } } }) },
    from(table) {
      const filters = {};
      let update;
      return {
        select() { return this; },
        eq(key, value) { filters[key] = value; return this; },
        is(key, value) { return this.eq(key, value); },
        single() {
          assert.equal(table, "profiles");
          assert.equal(filters.id, owner);
          return { data: { skills: ["testing"] } };
        },
        update(value) { update = value; return this; },
        maybeSingle() {
          assert.equal(table, "jobs");
          assert.equal(filters.user_id, owner);
          assert.equal(filters.id, id);
          if (update) {
            assert.equal(filters["company_research->>researchedAt"], saved?.researchedAt ?? null);
            writes.push(update);
            saved = update.company_research;
          }
          return { data: { id, company: "Example", company_research: saved } };
        },
      };
    },
  };
  globalThis.researchFixtures = {
    createSupabaseServer: async () => db,
    captureServerEvent: event => events.push(event),
    research: async () => {
      calls++;
      if (fail) throw new Error("provider unavailable");
      return saved ? { ...full, researchQuality: "limited", sources: [] } : full;
    },
  };
  process.env.RESUME_PREVIEW_SECRET = "fixture-only";
  const mocks = {
    "next/cache": "export function revalidatePath() {} export function revalidateTag(tag) { globalThis.researchTag = tag; }",
    "@/lib/supabase-server": "export const {createSupabaseServer}=globalThis.researchFixtures",
    "@/lib/posthog-server": "export const {captureServerEvent}=globalThis.researchFixtures",
    "@/agent/research": "export const {research}=globalThis.researchFixtures",
  };
  const hooks = registerHooks({
    resolve(name, ctx, next) {
      if (Object.hasOwn(mocks, name)) return { shortCircuit: true, url: "data:text/javascript," + encodeURIComponent(mocks[name]) };
      if (name.startsWith("@/lib/")) return next(new URL("../" + name.slice(2) + ".ts", import.meta.url).href, ctx);
      return next(name, ctx);
    },
  });
  t.after(() => { hooks.deregister(); delete globalThis.researchFixtures; });
  const { POST } = await import("../app/api/agent/research/route.ts");
  const post = (body, viewer = owner) => POST(new Request("https://test.invalid", {
    method: "POST", headers: { "X-Profile-Owner": viewer }, body: JSON.stringify({ jobId: id, ...body }),
  }));
  assert.equal((await post({}, "other")).status, 401);
  assert.equal((await post({ jobId: "bad" })).status, 400);
  assert.equal((await post({})).status, 200);
  assert.equal((await post({})).status, 200);
  assert.equal(calls, 1);
  fail = true;
  assert.equal((await post({ refresh: true })).status, 502);
  fail = false;
  const { data, token } = await (await post({ refresh: true })).json();
  assert.equal(writes.length, 1);
  assert.equal(events.length, 1);
  assert.equal((await post({ approval: { data: { ...data, companyOverview: "edited" }, token } })).status, 409);
  assert.equal((await post({ approval: { data, token } })).status, 200);
  assert.equal(calls, 3);
  assert.equal(saved.researchQuality, "limited");
  assert.equal(events.length, 2);
  assert.equal(globalThis.researchTag, "analytics:" + owner);
  assert.deepEqual(events[1], { event: "company_researched", distinctId: owner, properties: { jobId: id, company: "Example" } });
});
