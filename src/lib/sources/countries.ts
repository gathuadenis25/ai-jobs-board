const NAMES: Record<string, string> = {
  "united states": "US", usa: "US", "u.s.": "US", us: "US", america: "US",
  "united kingdom": "GB", uk: "GB", england: "GB", canada: "CA", australia: "AU", "new zealand": "NZ",
  india: "IN", kenya: "KE", nigeria: "NG", "south africa": "ZA", ghana: "GH", egypt: "EG", pakistan: "PK",
  philippines: "PH", indonesia: "ID", vietnam: "VN", bangladesh: "BD", brazil: "BR", mexico: "MX",
  germany: "DE", france: "FR", spain: "ES", italy: "IT", netherlands: "NL", poland: "PL", portugal: "PT",
  ireland: "IE", japan: "JP", "south korea": "KR", korea: "KR", china: "CN", singapore: "SG",
  argentina: "AR", colombia: "CO", chile: "CL", peru: "PE", turkey: "TR", "saudi arabia": "SA", uae: "AE",
  "united arab emirates": "AE", israel: "IL", sweden: "SE", norway: "NO", denmark: "DK", finland: "FI",
  uganda: "UG", tanzania: "TZ", rwanda: "RW", ethiopia: "ET", morocco: "MA", malaysia: "MY",
  scotland: "GB", wales: "GB", london: "GB", "new york": "US", "san francisco": "US", toronto: "CA",
};

/** Turns a location string like "Remote - US or Canada" into ["US","CA"]. Empty = worldwide / unknown. */
export function parseCountries(location: string | null | undefined): string[] {
  if (!location) return [];
  const l = location.toLowerCase();
  if (/worldwide|anywhere|global|international/.test(l)) return [];
  const out = new Set<string>();
  for (const [name, code] of Object.entries(NAMES)) {
    const re = new RegExp(`(^|[^a-z])${name.replace(/\./g, "\\.")}([^a-z]|$)`);
    if (re.test(l)) out.add(code);
  }
  // US state abbreviations / cities hint at US-only roles
  if (!out.size && /,\s?(ca|ny|tx|wa|ma|il|fl|co|ga|nc|va|pa|oh|nj|az|or|mn)\b/.test(l)) out.add("US");
  return [...out];
}

export function isRemote(location: string | null | undefined, flag?: boolean) {
  if (flag) return true;
  return /remote|anywhere|worldwide|work from home|wfh|distributed/i.test(location ?? "");
}
