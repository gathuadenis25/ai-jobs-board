import { COUNTRIES, SITE } from "./site";

/**
 * hreflang alternates for pages that have a version per country.
 * Every country page is in English but targets a different region, so each gets
 * `en-<COUNTRY>`; `x-default` points at the worldwide version.
 *
 * @param suffix   path after the country slug, e.g. "" or "/coding"
 * @param fallback the worldwide page, e.g. "/jobs" or "/categories/coding"
 */
export function countryAlternates(suffix: string, fallback: string) {
  const languages: Record<string, string> = { "x-default": fallback };
  for (const c of COUNTRIES) languages[`en-${c.code}`] = `/remote-ai-jobs/${c.slug}${suffix}`;
  return languages;
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE.url}${it.path}` })),
  };
}

export function itemListLd(name: string, urls: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: urls.map((u, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE.url}${u}` })),
  };
}

export const bareName = (name: string) => name.replace(/^the /, "");
