import { fetchAshby } from "./ashby";
import { fetchGreenhouse } from "./greenhouse";
import { fetchHtml } from "./html";
import { fetchLever } from "./lever";
import type { RawJob, SourceConfig } from "./types";

export const SOURCE_TYPES = [
  { value: "manual", label: "Manual (add jobs by hand)" },
  { value: "greenhouse", label: "Greenhouse board (token)" },
  { value: "lever", label: "Lever postings (token)" },
  { value: "ashby", label: "Ashby job board (token)" },
  { value: "html", label: "Careers web page (URL)" },
] as const;

export async function fetchSource(s: SourceConfig): Promise<RawJob[]> {
  switch (s.type) {
    case "greenhouse":
      if (!s.token) throw new Error("Greenhouse board token is missing");
      return fetchGreenhouse(s.token);
    case "lever":
      if (!s.token) throw new Error("Lever company token is missing");
      return fetchLever(s.token, s.config?.region);
    case "ashby":
      if (!s.token) throw new Error("Ashby board name is missing");
      return fetchAshby(s.token);
    case "html":
      if (!s.url) throw new Error("Careers page URL is missing");
      return fetchHtml(s.url, s.config);
    default:
      return [];
  }
}
