import { unstable_cache, revalidateTag } from "next/cache";
import { getCategoryCounts, getCompanies, getStats } from "./queries";
import { getSettings } from "./settings";

// Shared, read-heavy data cached for a few minutes. Admin edits expire these tags right away.
export const cachedSettings = unstable_cache(getSettings, ["settings"], { tags: ["settings"], revalidate: 600 });
export const cachedCompanies = unstable_cache(() => getCompanies({ publishedOnly: true }), ["companies"], {
  tags: ["companies", "jobs"],
  revalidate: 300,
});
export const cachedStats = unstable_cache(getStats, ["stats"], { tags: ["jobs"], revalidate: 300 });
export const cachedCategoryCounts = unstable_cache(getCategoryCounts, ["category-counts"], { tags: ["jobs"], revalidate: 300 });

export function expireTags(...tags: string[]) {
  for (const t of tags) revalidateTag(t, { expire: 0 });
}
