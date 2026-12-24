import type { ProfileDraft } from "@/lib/profile";

export function resumeMissing(draft: ProfileDraft, email: string): string[] {
  const fields = {
    "full name": draft.name.trim(),
    email: email.trim(),
    location: draft.location.trim(),
    "current or recent job title": draft.title.trim(),
    "at least one skill": draft.skills.some((skill) => skill.trim()),
    "a role with company and title or education with degree, field, institution and year":
      draft.roles.some((role) => role.company.trim() && role.title.trim()) ||
      (draft.degree && draft.study.trim() && draft.institution.trim() && /^[1-9]\d{3}$/.test(draft.year)),
  };
  return Object.entries(fields).filter(([, present]) => !present).map(([label]) => label);
}
