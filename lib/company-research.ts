import { z } from "zod";

const item = z.string().trim().min(1).max(1200);
const list = z.array(item).max(16);
export const briefing = z.object({
  companyOverview: item, techStack: list, culture: list, whyThisRole: item,
  yourEdge: list.min(1), gapsToAddress: list.min(1), smartQuestions: list.min(1),
  interviewPrep: list.min(1),
});
export const dossier = briefing.extend({
  sources: z.array(z.url({ protocol: /^https$/ })).max(4),
  researchedAt: z.iso.datetime(),
  researchQuality: z.enum(["full", "limited"]),
});
export type Dossier = z.infer<typeof dossier>;

export function savedResearch(value: unknown): Dossier | null {
  return dossier.safeParse(value).data ?? null;
}

export function requiresConfirmation(current: Dossier | null, next: Dossier): boolean {
  return current?.researchQuality === "full" && next.researchQuality === "limited";
}
