import type { MetadataRoute } from "next";
import { db } from "@/db";
import { companies, jobs, posts } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { CATEGORIES, COUNTRIES, SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string) => `${SITE.url}${p}`;
  const now = new Date();
  const [jobRows, companyRows, postRows] = await Promise.all([
    db
      .select({ slug: jobs.slug, updatedAt: jobs.updatedAt })
      .from(jobs)
      .innerJoin(companies, eq(jobs.companyId, companies.id))
      .where(and(eq(jobs.status, "active"), eq(companies.published, true)))
      .orderBy(desc(jobs.postedAt))
      .limit(40000),
    db.query.companies.findMany({ where: eq(companies.published, true), columns: { slug: true, updatedAt: true } }),
    db.query.posts.findMany({ where: eq(posts.published, true), columns: { slug: true, updatedAt: true } }),
  ]);
  return [
    { url: u("/"), lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: u("/jobs"), lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: u("/companies"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: u("/guides"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: u("/tools/job-match"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/tools/pay-calculator"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/assistant"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/alerts"), changeFrequency: "monthly", priority: 0.5 },
    ...CATEGORIES.map((c) => ({ url: u(`/categories/${c.slug}`), lastModified: now, changeFrequency: "daily" as const, priority: 0.8 })),
    ...COUNTRIES.map((c) => ({ url: u(`/remote-ai-jobs/${c.slug}`), lastModified: now, changeFrequency: "daily" as const, priority: 0.8 })),
    ...COUNTRIES.flatMap((c) =>
      CATEGORIES.map((cat) => ({ url: u(`/remote-ai-jobs/${c.slug}/${cat.slug}`), lastModified: now, changeFrequency: "daily" as const, priority: 0.6 })),
    ),
    ...companyRows.map((c) => ({ url: u(`/companies/${c.slug}`), lastModified: c.updatedAt, changeFrequency: "daily" as const, priority: 0.8 })),
    ...postRows.map((p) => ({ url: u(`/guides/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...jobRows.map((j) => ({ url: u(`/jobs/${j.slug}`), lastModified: j.updatedAt, changeFrequency: "daily" as const, priority: 0.6 })),
  ];
}
