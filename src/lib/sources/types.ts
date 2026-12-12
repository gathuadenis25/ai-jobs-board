export type RawJob = {
  externalId: string;
  title: string;
  description: string; // plain text
  applyUrl: string;
  location?: string | null;
  remote?: boolean;
  countries?: string[];
  postedAt?: Date | null;
  validThrough?: Date | null;
  payMin?: number | null;
  payMax?: number | null;
  payUnit?: "hour" | "year" | "month" | "task";
  currency?: string;
  employmentType?: string;
};

export type SourceConfig = {
  type: string;
  token?: string | null;
  url?: string | null;
  config?: Record<string, string> | null;
};

export const USER_AGENT = `Mozilla/5.0 (compatible; JobBoardBot/1.0; +${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost"}/about)`;

export async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${new URL(url).host}`);
  return res.json() as Promise<T>;
}

export async function getText(url: string): Promise<string> {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "text/html,*/*" }, cache: "no-store", signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${new URL(url).host}`);
  return res.text();
}
