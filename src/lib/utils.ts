import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatPay(
  min?: string | number | null,
  max?: string | number | null,
  unit = "hour",
  currency = "USD",
) {
  const a = min != null ? Number(min) : null;
  const b = max != null ? Number(max) : null;
  if (a == null && b == null) return null;
  const sym = currency === "USD" ? "$" : currency === "EUR" ? "€" : currency === "GBP" ? "£" : `${currency} `;
  const fmt = (n: number) =>
    n >= 1000 ? `${sym}${Math.round(n / 1000)}k` : `${sym}${Number.isInteger(n) ? n : n.toFixed(2)}`;
  const suffix = unit === "hour" ? "/hr" : unit === "year" ? "/yr" : unit === "month" ? "/mo" : "/task";
  if (a != null && b != null && a !== b) return `${fmt(a)}–${fmt(b)}${suffix}`;
  return `${a != null && b == null ? "From " : ""}${fmt((a ?? b)!)}${suffix}`;
}

export function hourlyEquivalent(min?: string | number | null, max?: string | number | null, unit = "hour") {
  const a = min != null ? Number(min) : null;
  const b = max != null ? Number(max) : null;
  const v = b ?? a;
  if (v == null) return null;
  if (unit === "hour") return v;
  if (unit === "year") return v / 2000;
  if (unit === "month") return v / 160;
  return null;
}

export function timeAgo(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  const s = Math.max(0, (Date.now() - date.getTime()) / 1000);
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function stripHtml(html: string) {
  return html
    .replace(/<\s*(br|\/p|\/li|\/h\d|\/div)\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function decodeEntities(s: string) {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

/** Pull an hourly pay range like "$40-$60/hr" or "$45 per hour" out of free text. */
export function extractPay(text: string): { min: number; max: number; unit: "hour" | "year" } | null {
  const t = text.replace(/,/g, "");
  const hr = t.match(/\$\s?(\d{1,3}(?:\.\d+)?)\s*(?:-|–|to)\s*\$?\s?(\d{1,3}(?:\.\d+)?)\s*(?:usd)?\s*(?:\/|per\s*)\s*(?:hr|hour)/i);
  if (hr) return { min: Number(hr[1]), max: Number(hr[2]), unit: "hour" };
  const one = t.match(/(?:up to\s*)?\$\s?(\d{1,3}(?:\.\d+)?)\s*(?:usd)?\s*(?:\/|per\s*)\s*(?:hr|hour)/i);
  if (one) return { min: Number(one[1]), max: Number(one[1]), unit: "hour" };
  const yr = t.match(/\$\s?(\d{2,3})k?\s*(?:-|–|to)\s*\$?\s?(\d{2,3})k\b/i);
  if (yr) return { min: Number(yr[1]) * 1000, max: Number(yr[2]) * 1000, unit: "year" };
  return null;
}

export function deviceFromUA(ua: string | null) {
  if (!ua) return "unknown";
  if (/bot|crawl|spider|slurp|bing|google/i.test(ua)) return "bot";
  if (/mobile|android|iphone/i.test(ua)) return "mobile";
  if (/ipad|tablet/i.test(ua)) return "tablet";
  return "desktop";
}

export function hostOf(url?: string | null) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** True when the date is within the last `hours` hours. */
export function isRecent(date: Date | string, hours = 48) {
  return Date.now() - new Date(date).getTime() < hours * 3600_000;
}
