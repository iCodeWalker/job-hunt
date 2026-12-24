import { parse } from "tldts";

const intermediaries = new Set([
  "greenhouse", "lever", "myworkdayjobs", "myworkdaysite", "workday", "ashbyhq",
  "smartrecruiters", "indeed", "linkedin", "adzuna", "icims", "taleo", "workable",
  "jobvite", "bamboohr", "successfactors", "ziprecruiter", "applytojob", "recruitee",
]);

export function employerDomain(url: URL): string | null {
  const info = parse(url.hostname, { allowPrivateDomains: true });
  if (url.protocol !== "https:" || url.port || url.username || url.password ||
      !info.isIcann || !info.domain || intermediaries.has(info.domainWithoutSuffix ?? "")) return null;
  return info.domain;
}

function brand(company: string): string {
  return company.toLowerCase().replace(/\b(incorporated|limited|inc|corp|ltd|llc|pvt|plc|gmbh)\b/g, "")
    .replace(/[^a-z0-9]/g, "");
}

export function matchesEmployer(company: string, name: string): boolean {
  const expected = brand(company);
  return expected.length > 1 && expected !== "companyundisclosed" && expected === brand(name);
}

export async function homepage(company: string, redirect: string | null, request = fetch): Promise<string | null> {
  const slug = brand(company);
  if (!matchesEmployer(company, company)) return null;
  // Only contact Adzuna from our server. Inspect the outbound Location without fetching arbitrary hosts.
  const signal = AbortSignal.timeout(6000);
  try {
    let url = redirect ? new URL(redirect) : null;
    for (let hop = 0; url && hop < 5; hop++) {
      if (!/^https:\/\/www\.adzuna\.(com|in|ca|co\.uk|com\.au)$/.test(url.origin) || url.username || url.password) break;
      const response = await request(url, { redirect: "manual", signal, cache: "no-store" });
      await response.body?.cancel();
      const target = response.headers.get("location");
      if (!target || response.status < 300 || response.status >= 400) break;
      url = new URL(target, url);
      const domain = employerDomain(url);
      if (domain) return "https://" + domain;
    }
  } catch {
    // Some Adzuna destinations require JavaScript or have expired.
  }
  const guess = new URL("https://www." + slug.slice(0, 63) + ".com");
  return slug.length <= 63 && employerDomain(guess) ? guess.origin : null;
}

export function internalPage(value: string, base: string): string | null {
  try {
    const url = new URL(value, base);
    const domain = employerDomain(url);
    if (!domain || domain !== employerDomain(new URL(base))) return null;
    return url.origin + url.pathname;
  } catch {
    return null;
  }
}
