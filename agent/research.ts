import { homepage } from "@/lib/company-domain";
import { browse, type Evidence } from "@/lib/stagehand";
import type { JobDetails } from "@/lib/job-details";
import type { Dossier } from "@/lib/company-research";
import { synthesize, type Candidate } from "./research-synthesis";

export async function research(job: JobDetails, profile: Candidate, log: (message: string) => Promise<void>): Promise<Dossier> {
  const site = await homepage(job.company, job.source_url ?? job.external_apply_url);
  const warnings = new Set<string>();
  const evidence: Evidence[] = site ? await browse(site, job.company, message => warnings.add(message)).catch(() => {
    warnings.add("Browser research unavailable.");
    return [];
  }) : [];
  if (warnings.size) await log([...warnings].join(" ")).catch(() => console.warn("[research] Logging failed"));
  return synthesize(job, profile, evidence);
}
