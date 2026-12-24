import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import ts from "typescript";
import { PDFParse } from "pdf-parse";
import { profileDraft } from "../lib/profile.ts";
import { resumeMissing } from "../lib/resume-validation.ts";
import { validPreview, signPreview } from "../lib/resume-preview.ts";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "@/lib/supabase-server")
      return next("data:text/javascript,export const createSupabaseServer = async () => globalThis.fixtureDb");
    if (specifier === "next/cache") return next("data:text/javascript,export function revalidatePath(){}");
    if (specifier.startsWith("@/")) {
      const ext = specifier.includes("ResumeDocument") ? ".tsx" : ".ts";
      return next(new URL("../" + specifier.slice(2) + ext, import.meta.url).href);
    }
    return next(specifier);
  },
  load(url, context, next) {
    if (!url.endsWith(".tsx")) return next(url);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});

const { renderResume } = await import("../components/pdf/ResumeDocument.tsx");
const { generateCopy, validateCopy, professionalFacts } = await import("../agent/resume-generator.ts");
const { POST: generate } = await import("../app/api/resume/generate/route.ts");
const { POST: save, GET: view } = await import("../app/api/resume/generated/route.ts");
const role = { company: "Example Systems", title: "Developer", current: true, start: "2023-01", end: "", responsibilities: "Built React apps and fixed UI defects." };
const row = { full_name: "Sam Patel", location: "Pune, India", current_title: "Software Engineer",
  skills: ["React", "TypeScript", "SQL"], work_experience: [role], industries: [], job_titles_seeking: [],
  preferred_locations: [], salary_expectation: "private", phone: "1234567890",
  education: { degree: "Bachelor’s", study: "Computer Science", institution: "Example University", year: "2022" } };
const p = profileDraft(row);
const email = "sam@example.org";
const copy = { summary: "Software engineer experienced in React application development and interface maintenance.",
  bullets: [["Built React applications.", "Resolved user interface defects."]] };
process.env.RESUME_PREVIEW_SECRET = "synthetic-test-key";

test("eligibility accepts either education or work without preferences", () => {
  assert.deepEqual(resumeMissing({ ...p, roles: [] }, email), []);
  assert.deepEqual(resumeMissing({ ...p, degree: "" }, email), []);
  assert.equal(resumeMissing({ ...p, degree: "", roles: [], skills: [], title: " " }, "").length, 4);
  assert.doesNotMatch(JSON.stringify(professionalFacts(p)), /Sam Patel|private|1234567890|Pune/);
  assert.throws(() => validateCopy({ ...copy, bullets: [] }, p));
  assert.throws(() => validateCopy({ ...copy, bullets: [["Saved 20%"]] }, p));
  assert.throws(() => validateCopy({ ...copy, name: "Fake" }, p));
});

test("real renderer produces searchable one and two page PDFs and rejects overflow", async () => {
  await assert.rejects(renderResume({ ...p, name: "Sam \u{1f680}" }, email, copy), /Unsupported character/);
  const one = await renderResume(p, email, copy);
  const parser = new PDFParse({ data: new Uint8Array(one) });
  try {
    const { total, text } = await parser.getText();
    assert.equal(total, 1);
    for (const expected of [email, p.name, role.company, p.institution, copy.bullets[0][0]]) assert.ok(text.includes(expected), text);
    assert.doesNotMatch(text, /private|JobHunt/);
    if (process.env.SAMPLE_PNG) {
      const image = await parser.getScreenshot({ desiredWidth: 620 });
      writeFileSync(process.env.SAMPLE_PNG, image.pages[0].data);
    }
  } finally { await parser.destroy(); }
  const long = { ...p, skills: Array.from({ length: 55 }, (_, i) => "Professional skill " + i), roles: [role, role, role] };
  const verbose = { summary: "Professional experience. ".repeat(15),
    bullets: Array.from({ length: 3 }, () => Array(3).fill("Built React applications. ".repeat(8))) };
  const two = await renderResume(long, email, verbose);
  const pages = new PDFParse({ data: new Uint8Array(two) });
  try { assert.equal((await pages.getText()).total, 2); } finally { await pages.destroy(); }
  assert.equal(await renderResume({ ...long, skills: Array(100).fill("Software development ".repeat(4)) }, email, verbose), null);
});

test("preview signatures are owner-bound, exact and expire", (t) => {
  const bytes = Buffer.from("sample");
  const token = signPreview("a", bytes);
  assert.ok(validPreview("a", bytes, token));
  assert.ok(!validPreview("b", bytes, token));
  assert.ok(!validPreview("a", Buffer.from("changed"), token));
  t.mock.method(Date, "now", () => Number(token.split(".")[0]) + 1);
  assert.ok(!validPreview("a", bytes, token));
});

test("live synthetic generation", { skip: process.env.RUN_LIVE_GENERATION !== "1" }, async () => {
  const result = await generateCopy(p);
  assert.ok(result.summary);
  assert.equal(result.bullets.length, 1);
  assert.ok(await renderResume(p, email, result));
});

test("generation is read-only until the exact approved bytes are saved", async (t) => {
  let uploads = 0, calls = 0, linked, stored;
  const db = {
    auth: { getUser: async () => ({ data: { user: { id: "a", email } } }) },
    from: () => db, select: () => db, eq(key, id) { assert.equal(id, "a"); return db; },
    single: async () => ({ data: row }), update(data) { linked = data; return db; },
    storage: { from: () => ({
      upload(path, bytes) { uploads++; stored = bytes; assert.equal(path, "a/generated-resume.pdf"); return {}; },
      createSignedUrl(path, seconds) { assert.equal(seconds, 60); return { data: { signedUrl: "https://example.org/" + path } }; },
    }) },
  };
  globalThis.fixtureDb = db;
  process.env.OPENAI_API_KEY = "synthetic";
  t.mock.method(globalThis, "fetch", async () => {
    calls++;
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(copy) } }] });
  });
  const url = "https://example.org/api/resume/generate";
  const headers = { "X-Profile-Owner": "a" };
  assert.equal((await generate(new Request(url))).status, 401);
  const response = await generate(new Request(url, { method: "POST", headers }));
  assert.equal(response.status, 200);
  const body = new Uint8Array(await response.arrayBuffer());
  assert.equal(uploads, 0);
  const options = { method: "POST", body, headers: { ...headers, "Content-Type": "application/pdf",
    "Content-Length": String(body.length), "X-Resume-Preview": response.headers.get("X-Resume-Preview") } };
  const changed = body.slice();
  changed[80] ^= 1;
  assert.equal((await save(new Request(url, { ...options, body: changed }))).status, 403);
  assert.equal(uploads, 0);
  assert.equal((await save(new Request(url, options))).status, 200);
  assert.deepEqual(stored, body);
  assert.deepEqual(linked, { generated_resume_pdf_path: "a/generated-resume.pdf" });
  assert.equal(calls, 1);
  assert.equal((await view(new Request(url))).headers.get("location"), "https://example.org/a/generated-resume.pdf");
});
