import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { profileDraft } from "../lib/profile.ts";
import { mergeProfile } from "../lib/profile-merge.ts";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "@/lib/supabase-server")
      return next("data:text/javascript,export const createSupabaseServer = async () => globalThis.fixtureDb");
    if (specifier.startsWith("@/")) return next(new URL("../" + specifier.slice(2) + ".ts", import.meta.url).href);
    if (specifier === "./profile" && context.parentURL.endsWith("resume-extraction.ts")) return next("./profile.ts");
    return next(specifier);
  },
});
const { experienceYears, extractedProfile } = await import("../lib/resume-extraction.ts");
const { extractResume, readResume } = await import("../agent/resume-extractor.ts");

const role = { company: "Example", title: "Developer", current: false, start: "2020-01", end: "2022-01", responsibilities: "Built apps" };
const draft = profileDraft({ skills: ["SQL"], industries: [], work_experience: [role], job_titles_seeking: ["Engineer"], preferred_locations: [], salary_expectation: "100", work_authorization: "citizen", cover_letter_tone: "casual" });
const found = { name: "Sam", phone: "", location: "", linkedin: "", portfolio: "", title: "", level: "", years: "", skills: [], industries: [], roles: [], degree: "", study: "", institution: "", year: "" };

test("protected fields stay outside extraction and draft remains available for Undo", () => {
  const before = structuredClone(draft);
  const input = { ...found, skills: ["sql", "Go", "go"], salary: "0", tone: "formal", authorization: "", jobs: "" };
  assert.equal(extractedProfile.safeParse(input).success, false);
  const result = mergeProfile(draft, input);
  assert.deepEqual(result.draft, { ...before, name: "Sam", skills: ["SQL", "Go"] });
  assert.deepEqual(draft, before);
  assert.deepEqual([...result.changed], ["name", "skills"]);
  assert.equal(mergeProfile(result.draft, input).changed.size, 0);
  assert.equal(extractedProfile.safeParse({ ...found, portfolio: "javascript:alert(1)" }).success, false);
});

test("three latest roles preserve missing details and separate repeat employment", () => {
  const roles = [{ ...role, current: true, start: "2024-01", end: "" }, { ...role, responsibilities: "" }, { ...role, company: "Two", end: "2023-01" }];
  const result = mergeProfile({ ...draft, roles: [role, { ...role, company: "Old", end: "2020-02" }] }, { ...found, roles });
  assert.deepEqual(result.draft.roles, [roles[0], roles[2], role]);
});

test("overlapping intervals count once and unknown dates do not guess", () => {
  const date = new Date("2024-01-01Z");
  assert.equal(experienceYears([role, { ...role, start: "2021-01", current: true }], date), "4");
  assert.equal(experienceYears([{ ...role, start: "" }], date), "");
});

function pdf(text) {
  const stream = "BT /F1 11 Tf 40 700 Td (" + text + ") Tj ET";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 800 800] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream",
  ];
  let body = "%PDF-1.4\n";
  let xref = "xref\n0 6\n0000000000 65535 f \n";
  objects.forEach((obj, i) => {
    xref += String(body.length).padStart(10, "0") + " 00000 n \n";
    body += (i + 1) + " 0 obj\n" + obj + "\nendobj\n";
  });
  return new TextEncoder().encode(body + xref + "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + body.length + "\n%%EOF");
}
const sample = "Sam Example - Developer at Example Labs, Jan 2020 to Jan 2023. Skills: SQL, Go.";
test("private upload, replace, view, owner checks and extraction with simulated services", async (t) => {
  const resume = await import("../app/api/resume/route.ts");
  const extract = await import("../app/api/profile/extract/route.ts");
  const files = new Map();
  let owner = "sam";
  const db = {
    auth: { getUser: async () => ({ data: { user: owner ? { id: owner } : null } }) },
    storage: { from: (bucket) => {
      assert.equal(bucket, "resumes");
      return {
        upload: (path, bytes) => { files.set(path, new Blob([bytes])); return {}; },
        download: (path) => ({ data: files.get(path) }),
        createSignedUrl: (path, ttl) => ({ data: { signedUrl: "https://example.org/" + path + "?ttl=" + ttl } }),
      };
    } },
    from: () => db, update: () => db, eq: () => db, select: () => db, single: () => ({}),
  };
  globalThis.fixtureDb = db;
  const original = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = "test-only";
  t.after(() => {
    delete globalThis.fixtureDb;
    if (original === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = original;
  });
  const headers = { "X-Profile-Owner": "sam" };
  const request = new Request("http://localhost/", { method: "POST", headers });
  const upload = (body) => resume.POST(new Request("http://localhost/", {
    method: "POST", headers: { ...headers, "Content-Type": "application/pdf", "Content-Length": String(body.length) }, body,
  }));
  let output = { ...found, roles: [role], olderPeriods: [] };
  delete output.years;
  const api = t.mock.method(globalThis, "fetch", async (url, options) => {
    const input = JSON.parse(options.body);
    assert.equal(input.messages[1].content, sample);
    assert.equal(input.model, "gpt-4o");
    return Response.json({ choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: JSON.stringify(output) } }] });
  });
  assert.equal((await upload(pdf(""))).status, 200);
  assert.equal((await extract.POST(request)).status, 422);
  assert.equal((await upload(pdf(sample))).status, 200);
  assert.equal(files.size, 1);
  assert.equal((await resume.GET()).headers.get("location"), "https://example.org/sam/resume.pdf?ttl=60");
  owner = null;
  assert.equal((await extract.POST(request)).status, 401);
  owner = "other";
  assert.equal((await extract.POST(request)).status, 401);
  assert.equal((await extract.POST(new Request(request, { headers: { "X-Profile-Owner": owner } }))).status, 502);
  assert.equal(api.mock.callCount(), 0);
  owner = "sam";
  const [success, concurrent] = await Promise.all([extract.POST(request), extract.POST(request)]);
  assert.equal(concurrent.status, 409);
  assert.equal((await success.json()).data.years, "2");
  output = { name: 42 };
  assert.equal((await extract.POST(request)).status, 502);
});
test("read text from a synthetic PDF without adding page markers", async () => {
  assert.equal(await readResume(pdf(sample)), sample);
  assert.equal(await readResume(pdf("")), "");
  assert.equal(await readResume(new Uint8Array()), "");
});
test("live synthetic extraction", { skip: process.env.RUN_LIVE_RESUME !== "1" }, async () => {
  try {
    const data = await extractResume(await readResume(pdf(sample)));
    assert.equal(data.years, "3");
    assert.equal(data.name, "Sam Example");
  } catch (error) {
    assert.fail("Synthetic extraction failed: " + error.name + " " + (error.status ?? "") + " " + (error.code ?? error.cause?.code ?? ""));
  }
});
