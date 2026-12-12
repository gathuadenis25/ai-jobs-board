import { decodeEntities, extractPay, stripHtml } from "../utils";
import { getJson, type RawJob } from "./types";
import { isRemote, parseCountries } from "./countries";

type GH = { jobs: { id: number; title: string; absolute_url: string; updated_at: string; first_published?: string; location?: { name: string }; content?: string }[] };

export async function fetchGreenhouse(token: string): Promise<RawJob[]> {
  const data = await getJson<GH>(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(token)}/jobs?content=true`);
  return data.jobs.map((j) => {
    const description = stripHtml(decodeEntities(j.content ?? ""));
    const pay = extractPay(description);
    const loc = j.location?.name ?? null;
    return {
      externalId: String(j.id),
      title: j.title.trim(),
      description,
      applyUrl: j.absolute_url,
      location: loc,
      remote: isRemote(loc) || /remote/i.test(description.slice(0, 600)),
      countries: parseCountries(loc),
      postedAt: new Date(j.first_published ?? j.updated_at),
      payMin: pay?.min ?? null,
      payMax: pay?.max ?? null,
      payUnit: pay?.unit ?? "hour",
    };
  });
}
