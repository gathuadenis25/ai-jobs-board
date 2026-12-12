import { db } from "@/db";
import { assistantChats, clicks, companies, earnings, jobs, pageViews, subscribers } from "@/db/schema";
import { and, desc, eq, gte, isNull, sql } from "drizzle-orm";

export async function getDashboard(days: number) {
  const since = new Date(Date.now() - days * 864e5);
  const prevSince = new Date(Date.now() - 2 * days * 864e5);
  // postgres.js can't bind Date objects inside raw sql``; pass ISO strings cast to timestamptz.
  const sinceTs = sql`${since.toISOString()}::timestamptz`;
  const prevTs = sql`${prevSince.toISOString()}::timestamptz`;

  const [kpi] = await db
    .select({
      views: sql<number>`(SELECT count(*)::int FROM ${pageViews} WHERE ${pageViews.createdAt} >= ${sinceTs})`,
      visitors: sql<number>`(SELECT count(DISTINCT ${pageViews.visitorId})::int FROM ${pageViews} WHERE ${pageViews.createdAt} >= ${sinceTs})`,
      clicks: sql<number>`(SELECT count(*)::int FROM ${clicks} WHERE ${clicks.createdAt} >= ${sinceTs})`,
      prevViews: sql<number>`(SELECT count(*)::int FROM ${pageViews} WHERE ${pageViews.createdAt} >= ${prevTs} AND ${pageViews.createdAt} < ${sinceTs})`,
      prevClicks: sql<number>`(SELECT count(*)::int FROM ${clicks} WHERE ${clicks.createdAt} >= ${prevTs} AND ${clicks.createdAt} < ${sinceTs})`,
      newSubs: sql<number>`(SELECT count(*)::int FROM ${subscribers} WHERE ${subscribers.createdAt} >= ${sinceTs})`,
      totalSubs: sql<number>`(SELECT count(*)::int FROM ${subscribers} WHERE ${subscribers.unsubscribedAt} IS NULL AND ${subscribers.confirmed})`,
      chats: sql<number>`(SELECT count(*)::int FROM ${assistantChats} WHERE ${assistantChats.createdAt} >= ${sinceTs})`,
      earned: sql<string>`(SELECT COALESCE(sum(${earnings.amount}),0) FROM ${earnings} WHERE ${earnings.date} >= ${since.toISOString().slice(0, 10)})`,
      earnedAll: sql<string>`(SELECT COALESCE(sum(${earnings.amount}),0) FROM ${earnings})`,
      openJobs: sql<number>`(SELECT count(*)::int FROM ${jobs} WHERE ${jobs.status} = 'active')`,
    })
    .from(sql`(SELECT 1) AS one`);

  const daily = await db.execute<{ day: string; views: number; clicks: number }>(sql`
    WITH d AS (SELECT generate_series(date_trunc('day', ${sinceTs}), date_trunc('day', now()), interval '1 day') AS day)
    SELECT to_char(d.day, 'YYYY-MM-DD') AS day,
      (SELECT count(*)::int FROM page_views p WHERE date_trunc('day', p.created_at) = d.day) AS views,
      (SELECT count(*)::int FROM clicks c WHERE date_trunc('day', c.created_at) = d.day) AS clicks
    FROM d ORDER BY d.day`);

  const byCompany = await db
    .select({
      id: companies.id,
      name: companies.name,
      slug: companies.slug,
      referralActive: companies.referralActive,
      clicks: sql<number>`count(${clicks.id})::int`,
      earned: sql<string>`COALESCE((SELECT sum(e.amount) FROM earnings e WHERE e.company_id = ${companies.id} AND e.date >= ${since.toISOString().slice(0, 10)}),0)`,
      referrals: sql<number>`COALESCE((SELECT sum(e.referrals) FROM earnings e WHERE e.company_id = ${companies.id} AND e.date >= ${since.toISOString().slice(0, 10)}),0)::int`,
    })
    .from(companies)
    .leftJoin(clicks, and(eq(clicks.companyId, companies.id), gte(clicks.createdAt, since)))
    .groupBy(companies.id)
    .orderBy(desc(sql`count(${clicks.id})`))
    .limit(30);

  const topPages = await db
    .select({ path: pageViews.path, views: sql<number>`count(*)::int`, visitors: sql<number>`count(DISTINCT ${pageViews.visitorId})::int` })
    .from(pageViews)
    .where(gte(pageViews.createdAt, since))
    .groupBy(pageViews.path)
    .orderBy(desc(sql`count(*)`))
    .limit(12);

  const clickPages = await db
    .select({ path: clicks.fromPath, clicks: sql<number>`count(*)::int` })
    .from(clicks)
    .where(gte(clicks.createdAt, since))
    .groupBy(clicks.fromPath)
    .orderBy(desc(sql`count(*)`))
    .limit(10);

  const topJobs = await db
    .select({ id: jobs.id, title: jobs.title, slug: jobs.slug, company: companies.name, clicks: sql<number>`count(*)::int` })
    .from(clicks)
    .innerJoin(jobs, eq(clicks.jobId, jobs.id))
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(gte(clicks.createdAt, since))
    .groupBy(jobs.id, companies.name)
    .orderBy(desc(sql`count(*)`))
    .limit(10);

  const group = async (col: typeof pageViews.source | typeof pageViews.country | typeof pageViews.device) =>
    db
      .select({ key: col, n: sql<number>`count(*)::int` })
      .from(pageViews)
      .where(gte(pageViews.createdAt, since))
      .groupBy(col)
      .orderBy(desc(sql`count(*)`))
      .limit(10);

  const [sources, countries, devices] = await Promise.all([group(pageViews.source), group(pageViews.country), group(pageViews.device)]);

  return { kpi, daily: [...daily], byCompany, topPages, clickPages, topJobs, sources, countries, devices };
}

export { isNull };
