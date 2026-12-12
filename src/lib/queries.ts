import { db } from "@/db";
import { companies, jobs, posts, type Company, type Job } from "@/db/schema";
import { and, desc, eq, gte, ilike, inArray, or, sql, asc, type SQL, isNull, ne } from "drizzle-orm";

export type JobWithCompany = Job & { company: Company };

export type JobFilters = {
  q?: string;
  category?: string;
  company?: string;
  country?: string; // ISO code
  minPay?: number;
  remote?: boolean;
  sort?: "newest" | "pay";
  page?: number;
  perPage?: number;
};

/** Best hourly-equivalent pay, so per-task and yearly listings sort fairly. */
const hourlyPay = sql`(CASE WHEN ${jobs.payUnit} = 'hour' THEN COALESCE(${jobs.payMax}, ${jobs.payMin}) WHEN ${jobs.payUnit} = 'year' THEN COALESCE(${jobs.payMax}, ${jobs.payMin}) / 2000 WHEN ${jobs.payUnit} = 'month' THEN COALESCE(${jobs.payMax}, ${jobs.payMin}) / 160 ELSE NULL END)`;

function filterWhere(f: JobFilters): SQL[] {
  const w: SQL[] = [eq(jobs.status, "active"), eq(companies.published, true)];
  if (f.q) {
    const q = `%${f.q.trim()}%`;
    w.push(or(ilike(jobs.title, q), ilike(jobs.description, q), ilike(companies.name, q))!);
  }
  if (f.category) w.push(eq(jobs.category, f.category));
  if (f.company) w.push(eq(companies.slug, f.company));
  if (f.country)
    w.push(sql`(cardinality(${jobs.countries}) = 0 OR ${f.country.toUpperCase()} = ANY(${jobs.countries}))`);
  if (f.minPay)
    w.push(
      sql`${hourlyPay} >= ${f.minPay}`,
    );
  if (f.remote) w.push(eq(jobs.remote, true));
  return w;
}

export async function searchJobs(f: JobFilters) {
  const perPage = Math.min(f.perPage ?? 24, 100);
  const page = Math.max(1, f.page ?? 1);
  const where = and(...filterWhere(f));
  const order =
    f.sort === "pay"
      ? [sql`${hourlyPay} DESC NULLS LAST`, desc(jobs.postedAt)]
      : [desc(jobs.featured), desc(jobs.postedAt)];
  const [rows, [{ count }]] = await Promise.all([
    db
      .select({ job: jobs, company: companies })
      .from(jobs)
      .innerJoin(companies, eq(jobs.companyId, companies.id))
      .where(where)
      .orderBy(...order)
      .limit(perPage)
      .offset((page - 1) * perPage),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(jobs)
      .innerJoin(companies, eq(jobs.companyId, companies.id))
      .where(where),
  ]);
  return {
    jobs: rows.map((r) => ({ ...r.job, company: r.company })) as JobWithCompany[],
    total: count,
    page,
    pages: Math.max(1, Math.ceil(count / perPage)),
  };
}

export async function getJobBySlug(slug: string): Promise<JobWithCompany | null> {
  const [r] = await db
    .select({ job: jobs, company: companies })
    .from(jobs)
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(eq(jobs.slug, slug))
    .limit(1);
  return r ? { ...r.job, company: r.company } : null;
}

export async function getSimilarJobs(job: Job, limit = 6) {
  const rows = await db
    .select({ job: jobs, company: companies })
    .from(jobs)
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(and(eq(jobs.status, "active"), eq(jobs.category, job.category), ne(jobs.id, job.id), eq(companies.published, true)))
    .orderBy(desc(jobs.postedAt))
    .limit(limit);
  return rows.map((r) => ({ ...r.job, company: r.company })) as JobWithCompany[];
}

export async function getCompanies({ publishedOnly = true } = {}) {
  const counts = db
    .select({
      companyId: jobs.companyId,
      open: sql<number>`count(*)::int`.as("open"),
      payLow: sql<string | null>`min(${jobs.payMin}) FILTER (WHERE ${jobs.payUnit} = 'hour')`.as("pay_low"),
      payHigh: sql<string | null>`max(COALESCE(${jobs.payMax}, ${jobs.payMin})) FILTER (WHERE ${jobs.payUnit} = 'hour')`.as("pay_high"),
    })
    .from(jobs)
    .where(eq(jobs.status, "active"))
    .groupBy(jobs.companyId)
    .as("c");
  const rows = await db
    .select({ company: companies, open: counts.open, payLow: counts.payLow, payHigh: counts.payHigh })
    .from(companies)
    .leftJoin(counts, eq(counts.companyId, companies.id))
    .where(publishedOnly ? eq(companies.published, true) : undefined)
    .orderBy(desc(companies.featured), asc(companies.sortOrder), sql`${counts.open} DESC NULLS LAST`, asc(companies.name));
  return rows.map((r) => ({ ...r.company, openJobs: r.open ?? 0, payLow: r.payLow, payHigh: r.payHigh }));
}
export type CompanyWithStats = Awaited<ReturnType<typeof getCompanies>>[number];

export async function getCompanyBySlug(slug: string) {
  const list = await getCompanies({ publishedOnly: true });
  return list.find((c) => c.slug === slug) ?? null;
}

export async function getStats() {
  const [r] = await db
    .select({
      open: sql<number>`count(*)::int`,
      remote: sql<number>`count(*) FILTER (WHERE ${jobs.remote})::int`,
      companies: sql<number>`count(DISTINCT ${jobs.companyId})::int`,
      newToday: sql<number>`count(*) FILTER (WHERE ${jobs.postedAt} > now() - interval '24 hours')::int`,
      medianPay: sql<string | null>`percentile_cont(0.5) WITHIN GROUP (ORDER BY COALESCE(${jobs.payMax}, ${jobs.payMin})) FILTER (WHERE ${jobs.payUnit} = 'hour')`,
      topPay: sql<string | null>`max(COALESCE(${jobs.payMax}, ${jobs.payMin})) FILTER (WHERE ${jobs.payUnit} = 'hour')`,
    })
    .from(jobs)
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(and(eq(jobs.status, "active"), eq(companies.published, true)));
  return r;
}

export async function getCategoryCounts() {
  const rows = await db
    .select({ category: jobs.category, count: sql<number>`count(*)::int` })
    .from(jobs)
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(and(eq(jobs.status, "active"), eq(companies.published, true)))
    .groupBy(jobs.category);
  return Object.fromEntries(rows.map((r) => [r.category, r.count])) as Record<string, number>;
}

export async function getPublishedPosts(limit = 50) {
  return db.query.posts.findMany({
    where: eq(posts.published, true),
    orderBy: [desc(posts.publishedAt)],
    limit,
  });
}

export async function getPostBySlug(slug: string) {
  return db.query.posts.findFirst({ where: and(eq(posts.slug, slug), eq(posts.published, true)) });
}

export async function getJobsSince(since: Date, categories: string[] = [], limit = 20) {
  const w: SQL[] = [eq(jobs.status, "active"), gte(jobs.postedAt, since), eq(companies.published, true)];
  if (categories.length) w.push(inArray(jobs.category, categories));
  const rows = await db
    .select({ job: jobs, company: companies })
    .from(jobs)
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(and(...w))
    .orderBy(desc(jobs.featured), desc(jobs.postedAt))
    .limit(limit);
  return rows.map((r) => ({ ...r.job, company: r.company })) as JobWithCompany[];
}

export { isNull };
