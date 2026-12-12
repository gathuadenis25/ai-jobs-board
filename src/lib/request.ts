import { deviceFromUA, hostOf } from "./utils";

export function requestMeta(req: Request) {
  const h = req.headers;
  const country = h.get("x-vercel-ip-country") || h.get("cf-ipcountry") || h.get("x-country") || null;
  const ua = h.get("user-agent");
  const cookie = h.get("cookie") ?? "";
  const vid = cookie.match(/(?:^|; )vid=([^;]+)/)?.[1] ?? null;
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "0.0.0.0";
  return { country: country && country !== "XX" ? country.toUpperCase() : null, device: deviceFromUA(ua), vid, ip, referrer: h.get("referer") };
}

export function sourceFrom(referrer: string | null, utm: string | null, selfHost?: string) {
  if (utm) return utm.toLowerCase().slice(0, 60);
  const host = hostOf(referrer);
  if (!host || (selfHost && host === selfHost)) return "direct";
  if (/google\./.test(host)) return "google";
  if (/bing\.com/.test(host)) return "bing";
  if (/facebook|fb\.com/.test(host)) return "facebook";
  if (/t\.co|twitter|x\.com/.test(host)) return "x";
  if (/linkedin/.test(host)) return "linkedin";
  if (/reddit/.test(host)) return "reddit";
  if (/whatsapp|wa\.me/.test(host)) return "whatsapp";
  if (/t\.me|telegram/.test(host)) return "telegram";
  if (/youtube/.test(host)) return "youtube";
  if (/tiktok/.test(host)) return "tiktok";
  if (/instagram/.test(host)) return "instagram";
  return host.slice(0, 60);
}

export async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s + (process.env.AUTH_SECRET ?? "")));
  return Buffer.from(buf).toString("hex").slice(0, 32);
}
