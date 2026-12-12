import { extractPay } from "../utils";
import { getJson, type RawJob } from "./types";
import { isRemote, parseCountries } from "./countries";

type Lever = {
  id: string;
  text: string;
  hostedUrl: string;
  applyUrl?: string;
  createdAt: number;
  workplaceType?: string;
  descriptionPlain?: string;
  additionalPlain?: string;
  lists?: { text: string; content: string }[];
  categories?: { location?: string; commitment?: string; team?: string; allLocations?: string[] };
  salaryRange?: { min: number; max: number; currency: string; interval: string };
}[];

export async function fetchLever(token: string, region?: string): Promise<RawJob[]> {
  const host = region === "eu" ? "api.eu.lever.co" : "api.lever.co";
  const data = await getJson<Lever>(`https://${host}/v0/postings/${encodeURIComponent(token)}?mode=json`);
  return data.map((j) => {
    const lists = (j.lists ?? []).map((l) => `${l.text}\n${l.content.replace(/<li>/g, "• ").replace(/<[^>]+>/g, "\n")}`).join("\n\n");
    const description = [j.descriptionPlain, lists, j.additionalPlain].filter(Boolean).join("\n\n").replace(/\n{3,}/g, "\n\n").trim();
    const loc = j.categories?.location ?? null;
    const sr = j.salaryRange;
    const unit = sr?.interval?.includes("hour") ? "hour" : sr?.interval?.includes("month") ? "month" : "year";
    const pay = sr ? { min: sr.min, max: sr.max, unit } : extractPay(description);
    return {
      externalId: j.id,
      title: j.text.trim(),
      description,
      applyUrl: j.hostedUrl,
      location: loc,
      remote: j.workplaceType === "remote" || isRemote(loc),
      countries: parseCountries((j.categories?.allLocations ?? [loc ?? ""]).join(", ")),
      postedAt: new Date(j.createdAt),
      payMin: pay?.min ?? null,
      payMax: pay?.max ?? null,
      payUnit: (pay?.unit as RawJob["payUnit"]) ?? "hour",
      currency: sr?.currency ?? "USD",
    };
  });
}
