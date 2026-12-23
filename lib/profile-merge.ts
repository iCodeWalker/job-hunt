import type { ProfileDraft, Role } from "./profile";
import type { ExtractedProfile } from "./resume-extraction";

function key(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function union(existing: string[], found: string[]): string[] {
  const tags = [...existing];
  const seen = new Set(tags.map(key));
  for (const tag of found) {
    if (!seen.has(key(tag)) && tags.length < 100) {
      tags.push(tag);
      seen.add(key(tag));
    }
  }
  return tags;
}

function sameRole(a: Role, b: Role): boolean {
  if (key(a.company) !== key(b.company) || key(a.title) !== key(b.title)) return false;
  if (a.start && b.start) return a.start === b.start;
  return !a.end || !b.end || a.end === b.end;
}

function recency(role: Role): string {
  return (role.current ? "9999-12" : role.end || role.start) + role.start;
}

function mergeRoles(existing: Role[], found: Role[]): Role[] {
  const usable = found.filter((role) => role.company && role.title);
  if (!usable.length) return existing;
  const result: Role[] = [];
  for (const role of [...existing, ...usable]) {
    const index = result.findIndex((item) => sameRole(item, role));
    if (index < 0) {
      result.push(role);
      continue;
    }
    const previous = result[index];
    const current = role.current || (!role.end && previous.current);
    const start = role.start || previous.start;
    const end = current ? "" : role.end || previous.end;
    if (end && start > end) continue;
    const merged = {
      ...role, current, start, end,
      responsibilities: role.responsibilities || previous.responsibilities,
    };
    if (JSON.stringify(previous) !== JSON.stringify(merged)) result[index] = merged;
  }
  return result.sort((a, b) => recency(b).localeCompare(recency(a))).slice(0, 3);
}

export function mergeProfile(before: ProfileDraft, found: ExtractedProfile): {
  draft: ProfileDraft;
  changed: Set<keyof ProfileDraft>;
} {
  const draft = { ...before };
  const scalarKeys = [
    "name", "phone", "location", "linkedin", "portfolio", "title", "years",
    "study", "institution", "year",
  ] as const;
  for (const field of scalarKeys) {
    if (found[field]) draft[field] = found[field];
  }
  draft.level = found.level || before.level;
  draft.degree = found.degree || before.degree;
  draft.skills = union(before.skills, found.skills);
  draft.industries = union(before.industries, found.industries);
  draft.roles = mergeRoles(before.roles, found.roles);
  const changed = new Set<keyof ProfileDraft>();
  for (const field of [...scalarKeys, "level", "degree", "skills", "industries", "roles"] as const) {
    if (JSON.stringify(before[field]) !== JSON.stringify(draft[field])) changed.add(field);
  }
  return { draft, changed };
}
