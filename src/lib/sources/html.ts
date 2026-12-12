import * as cheerio from "cheerio";
import { extractPay, stripHtml } from "../utils";
import { getText, type RawJob } from "./types";
import { allowedByRobots } from "./robots";
import { isRemote, parseCountries } from "./countries";

type JsonLdJob = {
  "@type"?: string | string[];
  title?: string;
  description?: string;
  url?: string;
  identifier?: { value?: string } | string;
  datePosted?: string;
  validThrough?: string;
  employmentType?: string | string[];
  jobLocationType?: string;
  jobLocation?: { address?: { addressCountry?: string | { name?: string }; addressLocality?: string } } | unknown[];
  applicantLocationRequirements?: { name?: string } | { name?: string }[];
  baseSalary?: { currency?: string; value?: { minValue?: number; maxValue?: number; value?: number; unitText?: string } };
};

function collectJsonLd($: cheerio.CheerioAPI): JsonLdJob[] {
  const out: JsonLdJob[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const data = JSON.parse($(el).contents().text());
      const walk = (n: unknown) => {
        if (Array.isArray(n)) n.forEach(walk);
        else if (n && typeof n === "object") {
          const o = n as Record<string, unknown>;
          const t = o["@type"];
          if (t === "JobPosting" || (Array.isArray(t) && t.includes("JobPosting"))) out.push(o as JsonLdJob);
          if (o["@graph"]) walk(o["@graph"]);
        }
      };
      walk(data);
    } catch {
      /* ignore invalid blocks */
    }
  });
  return out;
}

function fromJsonLd(j: JsonLdJob, pageUrl: string): RawJob | null {
  if (!j.title) return null;
  const description = stripHtml(j.description ?? "");
  const id = typeof j.identifier === "string" ? j.identifier : j.identifier?.value;
  const v = j.baseSalary?.value;
  const unit = (v?.unitText ?? "HOUR").toLowerCase();
  const pay = v ? { min: v.minValue ?? v.value ?? null, max: v.maxValue ?? v.value ?? null } : extractPay(description);
  const req = Array.isArray(j.applicantLocationRequirements) ? j.applicantLocationRequirements : j.applicantLocationRequirements ? [j.applicantLocationRequirements] : [];
  const locText = req.map((r) => r.name ?? "").join(", ");
  return {
    externalId: String(id ?? j.url ?? `${pageUrl}#${j.title}`),
    title: j.title.trim(),
    description,
    applyUrl: j.url ?? pageUrl,
    location: locText || null,
    remote: j.jobLocationType === "TELECOMMUTE" || isRemote(locText),
    countries: parseCountries(locText),
    postedAt: j.datePosted ? new Date(j.datePosted) : null,
    validThrough: j.validThrough ? new Date(j.validThrough) : null,
    payMin: pay?.min ?? null,
    payMax: pay?.max ?? null,
    payUnit: unit.includes("year") ? "year" : unit.includes("month") ? "month" : "hour",
    currency: j.baseSalary?.currency ?? "USD",
  };
}

/**
 * Reads a careers page. Uses JobPosting structured data when present; otherwise uses CSS selectors
 * from the company's source config: { item, title, link, location?, pay? }.
 */
export async function fetchHtml(url: string, config?: Record<string, string> | null): Promise<RawJob[]> {
  if (!(await allowedByRobots(url))) throw new Error("Blocked by robots.txt — not collecting this page");
  const html = await getText(url);
  const $ = cheerio.load(html);
  const ld = collectJsonLd($).map((j) => fromJsonLd(j, url)).filter(Boolean) as RawJob[];
  if (ld.length) return ld;
  if (!config?.item || !config?.title) return [];
  const out: RawJob[] = [];
  $(config.item).each((_, el) => {
    const node = $(el);
    const title = node.find(config.title).first().text().trim() || node.text().trim().split("\n")[0];
    const href = node.find(config.link || "a").first().attr("href") || node.attr("href");
    if (!title || !href) return;
    const link = new URL(href, url).toString();
    const loc = config.location ? node.find(config.location).first().text().trim() : "";
    const payText = config.pay ? node.find(config.pay).first().text() : node.text();
    const pay = extractPay(payText);
    out.push({
      externalId: link,
      title,
      description: node.text().replace(/\s+/g, " ").trim().slice(0, 1500),
      applyUrl: link,
      location: loc || null,
      remote: true,
      countries: parseCountries(loc),
      payMin: pay?.min ?? null,
      payMax: pay?.max ?? null,
      payUnit: pay?.unit ?? "hour",
    });
  });
  return out;
}
