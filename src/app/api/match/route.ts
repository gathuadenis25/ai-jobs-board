import { z } from "zod";
import { db } from "@/db";
import { companies, jobs } from "@/db/schema";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { formatPay } from "@/lib/utils";

const Body = z.object({
  categories: z.array(z.string()).max(11),
  level: z.enum(["student", "bachelor", "master", "phd", "professional"]).optional(),
  languages: z.array(z.string()).max(10).optional(),
  country: z.string().max(2).optional(),
  minPay: z.number().min(0).max(500).optional(),
});

/** Scores open roles against quiz answers and returns the best matches. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid answers" }, { status: 400 });
  const a = parsed.data;
  const cats = a.categories.length ? a.categories : ["generalist"];
  const where = [eq(jobs.status, "active"), eq(companies.published, true), inArray(jobs.category, [...cats, "generalist"])];
  if (a.country) where.push(sql`(cardinality(${jobs.countries}) = 0 OR ${a.country.toUpperCase()} = ANY(${jobs.countries}))`);
  const rows = await db
    .select({ job: jobs, company: companies })
    .from(jobs)
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(and(...where))
    .orderBy(desc(jobs.postedAt))
    .limit(300);

  const advanced = a.level === "phd" || a.level === "master" || a.level === "professional";
  const langs = (a.languages ?? []).map((l) => l.toLowerCase());
  const scored = rows.map(({ job, company }) => {
    const text = `${job.title} ${job.description ?? ""}`.toLowerCase();
    let score = cats.includes(job.category) ? 50 : 15;
    const pay = Number(job.payMax ?? job.payMin ?? 0);
    if (a.minPay && job.payUnit === "hour") score += pay >= a.minPay ? 15 : -20;
    if (/phd|doctor|licensed|md\b|jd\b|cpa|senior|expert/.test(text)) score += advanced ? 15 : -15;
    for (const l of langs) if (l !== "english" && text.includes(l)) score += 20;
    if (job.countries.length && a.country && job.countries.includes(a.country.toUpperCase())) score += 5;
    if (Date.now() - new Date(job.postedAt).getTime() < 7 * 864e5) score += 5;
    return {
      score,
      job: {
        id: job.id,
        slug: job.slug,
        title: job.title,
        company: company.name,
        companySlug: company.slug,
        logoUrl: company.logoUrl,
        pay: formatPay(job.payMin, job.payMax, job.payUnit, job.currency),
        category: job.category,
      },
    };
  });
  scored.sort((x, y) => y.score - x.score);
  const top = scored.slice(0, 12).map((s) => ({ ...s.job, match: Math.max(40, Math.min(98, s.score + 20)) }));
  return Response.json({ matches: top, total: rows.length });
}
