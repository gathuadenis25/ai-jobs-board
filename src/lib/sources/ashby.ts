import { extractPay } from "../utils";
import { getJson, type RawJob } from "./types";
import { isRemote, parseCountries } from "./countries";

type Ashby = {
  jobs: {
    id: string;
    title: string;
    location?: string;
    secondaryLocations?: { location: string }[];
    isRemote?: boolean;
    isListed?: boolean;
    descriptionPlain?: string;
    publishedAt?: string;
    jobUrl: string;
    applyUrl?: string;
    employmentType?: string;
    compensation?: { compensationTierSummary?: string; scrapeableCompensationSalarySummary?: string };
  }[];
};

export async function fetchAshby(token: string): Promise<RawJob[]> {
  const data = await getJson<Ashby>(`https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(token)}?includeCompensation=true`);
  return data.jobs
    .filter((j) => j.isListed !== false)
    .map((j) => {
      const description = (j.descriptionPlain ?? "").trim();
      const comp = j.compensation?.compensationTierSummary ?? j.compensation?.scrapeableCompensationSalarySummary ?? "";
      const pay = extractPay(`${comp} ${description.slice(0, 3000)}`);
      const locs = [j.location, ...(j.secondaryLocations ?? []).map((s) => s.location)].filter(Boolean).join(", ");
      return {
        externalId: j.id,
        title: j.title.trim(),
        description,
        applyUrl: j.jobUrl,
        location: j.location ?? null,
        remote: Boolean(j.isRemote) || isRemote(locs),
        countries: parseCountries(locs),
        postedAt: j.publishedAt ? new Date(j.publishedAt) : null,
        payMin: pay?.min ?? null,
        payMax: pay?.max ?? null,
        payUnit: pay?.unit ?? "hour",
        employmentType: j.employmentType === "FullTime" ? "FULL_TIME" : j.employmentType === "PartTime" ? "PART_TIME" : "CONTRACTOR",
      };
    });
}
