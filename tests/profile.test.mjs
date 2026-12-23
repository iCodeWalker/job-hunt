import assert from "node:assert/strict";
import test from "node:test";
import { completion, profileDraft, profileSchema, profileUpdate } from "../lib/profile.ts";
import { isResumePdf, MAX_RESUME_BYTES } from "../lib/resume.ts";

const email = "test@example.org";
const initial = profileDraft({
  skills: [],
  industries: [],
  work_experience: [],
  job_titles_seeking: [],
  preferred_locations: [],
});
const graduate = {
  ...initial,
  name: "Test User",
  phone: "+1 (555) 123-4567",
  location: "London",
  title: "Graduate Developer",
  level: "junior",
  years: "0",
  skills: ["TypeScript"],
  degree: "Bachelor’s",
  study: "Computing",
  institution: "Example University",
  year: "2026",
  jobs: "Developer, Engineer",
};
const role = {
  company: "Example",
  title: "Developer",
  start: "2023-06",
  end: "2025-06",
  current: false,
  responsibilities: "Built applications.",
};

test("a partial save can clear fields without changing identity or the active resume", () => {
  const parsed = profileSchema.parse({
    ...initial,
    id: "another",
    email,
    is_complete: true,
    resume_pdf_path: "other",
  });
  const patch = profileUpdate(parsed, email);
  assert.equal(patch.is_complete, false);
  assert.equal(patch.cover_letter_tone, "formal");
  assert.equal(patch.years_experience, null);
  assert.equal(patch.education, null);
  assert.equal(patch.phone, null);
  for (const key of ["email", "id", "resume_pdf_path", "first_completed_at"]) assert.ok(!(key in patch));
  assert.equal(completion(parsed, email).percent, 10);
});

test("zero years satisfies work history and optional fields do not block completion", () => {
  assert.deepEqual(completion(graduate, email), { missing: [], percent: 100 });
  assert.equal(profileUpdate(profileSchema.parse(graduate), email).years_experience, 0);
  assert.deepEqual(completion({ ...graduate, phone: "", location: "", year: "" }, email), {
    missing: ["phone", "location", "education"],
    percent: 70,
  });
  assert.deepEqual(completion({ ...graduate, years: "1" }, email).missing, ["work"]);
  assert.equal(profileUpdate({ ...graduate, level: "" }, email).is_complete, false);
});

test("saved preferences, education, links, tags and employment round-trip", () => {
  const draft = profileSchema.parse({
    ...graduate,
    level: "mid",
    years: "3",
    roles: [role, { ...role, current: true, end: "" }],
    authorization: "permanent_resident",
    industries: ["Finance"],
    remote: "hybrid",
    locations: "London, Toronto",
    linkedin: "https://www.linkedin.com/in/example",
    portfolio: "https://example.org",
    salary: "$90k",
    tone: "enthusiastic",
  });
  const patch = profileUpdate(draft, email);
  assert.equal(patch.is_complete, true);
  assert.deepEqual(profileDraft(patch), draft);
  assert.equal(
    profileUpdate({ ...draft, roles: [{ ...role, current: true }] }, email).work_experience[0].end,
    "",
  );
});

test("invalid fields are rejected before a write", () => {
  for (const invalid of [
    { roles: Array(4).fill(role) },
    { roles: [{ ...role, end: "2020-01" }] },
    { roles: [{ ...role, start: "2026-14" }] },
    { years: "-1" },
    { year: "abc" },
    { phone: "not a phone" },
    { portfolio: "javascript:alert(1)" },
    { tone: "unknown" },
    { remote: "unknown" },
    { authorization: "unknown" },
    { skills: [" "] },
  ])
    assert.equal(profileSchema.safeParse({ ...graduate, ...invalid }).success, false);
});

test("PDF checks cover the 5 MB boundary and truncated or mislabeled documents", () => {
  const pdf = Buffer.alloc(MAX_RESUME_BYTES, 32);
  pdf.write("%PDF-1.7");
  pdf.write("%%EOF", pdf.length - 5);
  assert.ok(isResumePdf(pdf));
  assert.ok(!isResumePdf(Buffer.concat([pdf, Buffer.from(" ")])));
  assert.ok(!isResumePdf(pdf.subarray(0, 100)));
  assert.ok(!isResumePdf(Buffer.from("invalid%%EOF")));
});
