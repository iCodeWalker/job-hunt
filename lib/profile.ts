import { z } from "zod";
import type { Database } from "./database.types";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export const levels = ["junior", "mid", "senior", "lead"] as const;
export const authorizations = ["citizen", "permanent_resident", "visa_required"] as const;
export const degrees = [
  "High School",
  "Associate",
  "Bachelor’s",
  "Master’s",
  "Doctorate",
  "Other",
] as const;
export const remoteOptions = ["any", "remote", "hybrid", "onsite"] as const;
export const tones = ["formal", "casual", "enthusiastic"] as const;

const shortText = z.string().trim().max(200);
const month = z.string().regex(/^$|^[1-9]\d{3}-(0[1-9]|1[0-2])$/, "Enter a valid month.");
const link = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (!value) return true;
    return URL.canParse(value) && ["http:", "https:"].includes(new URL(value).protocol);
  }, "Enter a full URL starting with https:// or http://.");
const tags = z.array(z.string().trim().min(1).max(100)).max(100);

const roleSchema = z
  .object({
    company: shortText,
    title: shortText,
    start: month,
    end: month,
    current: z.boolean(),
    responsibilities: z.string().trim().max(5000),
  })
  .refine(
    (role) => role.current || !role.start || !role.end || role.start <= role.end,
    "A role cannot end before it starts.",
  );

const educationSchema = z.object({
  degree: z.enum(degrees).or(z.literal("")),
  study: shortText,
  institution: shortText,
  year: z
    .string()
    .trim()
    .regex(/^$|^[1-9]\d{3}$/, "Enter a four-digit graduation year."),
});

export const profileSchema = z.object({
  name: shortText,
  phone: z
    .string()
    .trim()
    .max(40)
    .refine(
      (value) => !value || (/^[+\d()\s.-]+$/.test(value) && value.replace(/\D/g, "").length >= 7),
      "Enter a valid phone number.",
    ),
  location: shortText,
  linkedin: link,
  portfolio: link,
  authorization: z.enum(authorizations).or(z.literal("")),
  title: shortText,
  level: z.enum(levels).or(z.literal("")),
  years: z
    .string()
    .trim()
    .regex(/^$|^(0|[1-9]\d|[1-9]|100)$/, "Enter whole years of experience between 0 and 100."),
  skills: tags,
  industries: tags,
  roles: z.array(roleSchema).max(3),
  ...educationSchema.shape,
  jobs: z.string().trim().max(2000),
  remote: z.enum(remoteOptions),
  salary: shortText,
  locations: z.string().trim().max(2000),
  tone: z.enum(tones),
});

export type ProfileDraft = z.infer<typeof profileSchema>;
export type Role = z.infer<typeof roleSchema>;

export function profileDraft(row: ProfileRow): ProfileDraft {
  const education = educationSchema.parse(
    row.education ?? { degree: "", study: "", institution: "", year: "" },
  );
  return {
    name: row.full_name ?? "",
    phone: row.phone ?? "",
    location: row.location ?? "",
    linkedin: row.linkedin_url ?? "",
    portfolio: row.portfolio_url ?? "",
    authorization: profileSchema.shape.authorization.parse(row.work_authorization ?? ""),
    title: row.current_title ?? "",
    level: profileSchema.shape.level.parse(row.experience_level ?? ""),
    years: row.years_experience?.toString() ?? "",
    skills: row.skills,
    industries: row.industries,
    roles: profileSchema.shape.roles.parse(row.work_experience),
    ...education,
    jobs: row.job_titles_seeking.join(", "),
    remote: profileSchema.shape.remote.parse(row.remote_preference ?? "any"),
    salary: row.salary_expectation ?? "",
    locations: row.preferred_locations.join(", "),
    tone: profileSchema.shape.tone.parse(row.cover_letter_tone ?? "formal"),
  };
}

function list(value: string): string[] {
  return [
    ...new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

export function completion(draft: ProfileDraft, email: string): { missing: string[]; percent: number } {
  const checks = {
    name: draft.name.trim(),
    email: email.trim(),
    phone: draft.phone.trim() && profileSchema.shape.phone.safeParse(draft.phone).success,
    location: draft.location.trim(),
    title: draft.title.trim(),
    experience:
      draft.level && draft.years !== "" && profileSchema.shape.years.safeParse(draft.years).success,
    skills: draft.skills.some((skill) => skill.trim()),
    work: draft.years === "0" || draft.roles.some((role) => role.company.trim() && role.title.trim()),
    education:
      draft.degree && draft.study.trim() && draft.institution.trim() && /^[1-9]\d{3}$/.test(draft.year),
    preferences: list(draft.jobs).length,
  };
  const missing = Object.entries(checks)
    .filter(([, filled]) => !filled)
    .map(([label]) => label);
  return { missing, percent: 100 - missing.length * 10 };
}

export function profileUpdate(
  draft: ProfileDraft,
  email: string,
): Database["public"]["Tables"]["profiles"]["Update"] {
  const { degree, study, institution, year } = draft;
  return {
    full_name: draft.name || null,
    phone: draft.phone || null,
    location: draft.location || null,
    linkedin_url: draft.linkedin || null,
    portfolio_url: draft.portfolio || null,
    work_authorization: draft.authorization || null,
    current_title: draft.title || null,
    experience_level: draft.level || null,
    years_experience: draft.years === "" ? null : Number(draft.years),
    skills: draft.skills,
    industries: draft.industries,
    work_experience: draft.roles
      .map((role) => ({ ...role, end: role.current ? "" : role.end }))
      .filter((role) => Object.values(role).some(Boolean)),
    education: degree || study || institution || year ? { degree, study, institution, year } : null,
    job_titles_seeking: list(draft.jobs),
    remote_preference: draft.remote,
    salary_expectation: draft.salary || null,
    preferred_locations: list(draft.locations),
    cover_letter_tone: draft.tone,
    is_complete: completion(draft, email).percent === 100,
  };
}
