import { z } from "zod";
import { degrees, levels, profileSchema } from "./profile";

const period = z.object({ start: z.string(), end: z.string(), current: z.boolean() });
export const resumeOutput = z.strictObject({
  name: z.string(),
  phone: z.string(),
  location: z.string(),
  linkedin: z.string(),
  portfolio: z.string(),
  title: z.string(),
  level: z.enum([...levels, ""]),
  skills: z.array(z.string()),
  industries: z.array(z.string()),
  roles: z.array(period.extend({
    company: z.string(),
    title: z.string(),
    responsibilities: z.string(),
  })),
  olderPeriods: z.array(period),
  degree: z.enum([...degrees, ""]),
  study: z.string(),
  institution: z.string(),
  year: z.string(),
});

export const extractedProfile = profileSchema.omit({
  authorization: true, jobs: true, remote: true, salary: true, locations: true, tone: true,
}).strict();
export type ExtractedProfile = z.infer<typeof extractedProfile>;

function month(date: string): number {
  if (!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(date)) return NaN;
  return Number(date.slice(0, 4)) * 12 + Number(date.slice(5));
}

export function experienceYears(periods: z.infer<typeof period>[], now: Date): string {
  const today = now.getUTCFullYear() * 12 + now.getUTCMonth() + 1;
  const months = new Set<number>();
  for (const { start, end, current } of periods) {
    const from = month(start);
    const until = current ? today : month(end);
    if (!(from <= until && until <= today && today - from <= 1200)) return "";
    for (let i = from; i < until; i++) months.add(i);
  }
  return months.size ? String(Math.floor(months.size / 12)) : "";
}

export function validateExtraction(output: z.infer<typeof resumeOutput>): ExtractedProfile {
  const { olderPeriods, ...fields } = output;
  return extractedProfile.parse({
    ...fields,
    years: experienceYears([...fields.roles, ...olderPeriods], new Date()),
  });
}
