import { USER_AGENT } from "./types";

const cache = new Map<string, { rules: string[]; at: number }>();

/** Minimal robots.txt check: honours Disallow rules for "User-agent: *". */
export async function allowedByRobots(target: string) {
  const u = new URL(target);
  const key = u.origin;
  let entry = cache.get(key);
  if (!entry || Date.now() - entry.at > 1000 * 60 * 60 * 6) {
    let rules: string[] = [];
    try {
      const res = await fetch(`${u.origin}/robots.txt`, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const txt = await res.text();
        let applies = false;
        for (const raw of txt.split(/\r?\n/)) {
          const line = raw.split("#")[0].trim();
          const [k, ...rest] = line.split(":");
          const v = rest.join(":").trim();
          if (/^user-agent$/i.test(k)) applies = v === "*";
          else if (applies && /^disallow$/i.test(k) && v) rules.push(v);
        }
      }
    } catch {
      rules = [];
    }
    entry = { rules, at: Date.now() };
    cache.set(key, entry);
  }
  return !entry.rules.some((r) => u.pathname.startsWith(r.replace(/\*.*$/, "")));
}
