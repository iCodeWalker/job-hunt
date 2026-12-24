import { z } from "zod";

const markets = {
  us: ["USD", "com", "us|usa|united states|united states of america"],
  gb: ["GBP", "co.uk", "gb|uk|united kingdom|england|scotland|wales"],
  ca: ["CAD", "ca", "canada"],
  au: ["AUD", "com.au", "au|australia"],
  in: ["INR", "in", "india"],
} as const;
type Country = keyof typeof markets;

export function resolveLocation(input: string): { country: Country; where: string } {
  const where = input.trim();
  for (const country of Object.keys(markets) as Country[]) {
    const suffix = new RegExp("(?:^|,\\s*|\\s+)(?:" + markets[country][2] + ")$", "i");
    if (suffix.test(where)) return { country, where: where.replace(suffix, "").trim() };
  }
  // CA and IN are also US state abbreviations. Prefer full country names after cities.
  if (/^(ca|in)$/i.test(where)) return { country: where.toLowerCase() as Country, where: "" };
  if (/\b(bengaluru|bangalore|mumbai|delhi|hyderabad|pune|chennai|gurgaon|gurugram|noida|kolkata|ahmedabad|kochi|jaipur|indore|chandigarh|ncr)\b/i.test(where))
    return { country: "in", where };
  if (/\b(toronto|vancouver|ottawa|montreal|calgary|ontario|quebec)\b/i.test(where))
    return { country: "ca", where };
  if (/\b(sydney|melbourne|brisbane|perth|adelaide)\b/i.test(where)) return { country: "au", where };
  if (/\b(london|manchester|edinburgh|glasgow|leeds|bristol)\b/i.test(where)) return { country: "gb", where };
  return { country: "us", where };
}

const listing = z.object({
  id: z.union([z.string().trim().min(1), z.int().positive()]).transform(String),
  title: z.string().trim().min(1),
  company: z.object({ display_name: z.string().trim().nullish() }).nullish(),
  location: z.object({ display_name: z.string() }).nullish(),
  description: z.string(),
  redirect_url: z.url(),
  salary_min: z.number().nullish(),
  salary_max: z.number().nullish(),
  salary_is_predicted: z.string().optional(),
  contract_type: z.string().optional(),
  contract_time: z.string().optional(),
});

function salary(job: z.infer<typeof listing>, country: Country): string | null {
  const { salary_min: min, salary_max: max } = job;
  if (!min && !max) return null;
  const format = new Intl.NumberFormat(country === "in" ? "en-IN" : "en-US", {
    style: "currency", currency: markets[country][0], maximumFractionDigits: 0,
  }).format;
  const range = min && max ? (min === max ? format(min) : format(min) + " – " + format(max))
    : min ? "From " + format(min) : "Up to " + format(max!);
  return job.salary_is_predicted === "1" ? range + " (est.)" : range;
}

export type Job = {
  external_job_id: string; title: string; company: string; location: string | null;
  salary: string | null; job_type: string; about_role: string;
  source_url: string; external_apply_url: string;
};

export async function searchJobs(jobTitle: string, location: string): Promise<{ jobs: Job[]; found: number }> {
  const { country, where } = resolveLocation(location);
  const { ADZUNA_APP_ID, ADZUNA_APP_KEY } = process.env;
  if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) throw new Error("Missing search credentials");
  const params = new URLSearchParams({
    app_id: ADZUNA_APP_ID, app_key: ADZUNA_APP_KEY, what: jobTitle,
    category: "it-jobs", results_per_page: "10", "content-type": "application/json",
  });
  if (where) params.set("where", where);
  const response = await fetch("https://api.adzuna.com/v1/api/jobs/" + country + "/search/1?" + params,
    { cache: "no-store", signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Search unavailable");
  const { results } = z.object({ results: z.array(z.unknown()) }).parse(await response.json());
  const jobs = new Map<string, Job>();
  let invalid = 0;
  for (const raw of results.slice(0, 10)) {
    const job = listing.safeParse(raw).data;
    if (!job || new URL(job.redirect_url).origin !== "https://www.adzuna." + markets[country][1]) {
      invalid++;
      continue;
    }
    jobs.set(job.id, {
      external_job_id: job.id, title: job.title, company: job.company?.display_name || "Company undisclosed",
      location: job.location?.display_name ?? null, salary: salary(job, country),
      job_type: job.contract_type === "contract" ? "contract" : job.contract_time === "part_time" ? "parttime" : "fulltime",
      about_role: job.description, source_url: job.redirect_url, external_apply_url: job.redirect_url,
    });
  }
  return { jobs: [...jobs.values()], found: jobs.size + invalid };
}
