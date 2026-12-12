import { db } from "@/db";
import { companies, jobs, syncRuns, type Company } from "@/db/schema";
import { and, eq, lt, notInArray, sql, isNotNull } from "drizzle-orm";
import { fetchSource } from "./sources";
import type { RawJob } from "./sources/types";
import { guessCategory } from "./site";
import { isRemote } from "./sources/countries";
import { slugify } from "./utils";

const INCLUDE_DEFAULT =
  /(ai|annotat|label|rater|evaluat|trainer|tutor|expert|rlhf|prompt|reviewer|specialist|contributor|freelance|contract|writer|translator|linguist|data)/i;

function wanted(company: Company, j: RawJob) {
  const cfg = company.sourceConfig ?? {};
  // Big employers list office jobs too; keep only remote roles when asked.
  if (cfg.remoteOnly === "true" && !isRemote(j.location, j.remote)) return false;
  if (cfg.include) return new RegExp(cfg.include, "i").test(j.title);
  if (cfg.exclude && new RegExp(cfg.exclude, "i").test(j.title)) return false;
  // When a company also lists in-house roles (sales, HR...), only keep AI-training style roles.
  if (cfg.onlyTraining === "true") return INCLUDE_DEFAULT.test(j.title);
  return true;
}

export async function syncCompany(company: Company) {
  const [run] = await db.insert(syncRuns).values({ companyId: company.id }).returning();
  let created = 0;
  let updated = 0;
  let expired = 0;
  try {
    const raw = (await fetchSource({ type: company.sourceType, token: company.sourceToken, url: company.sourceUrl, config: company.sourceConfig })).filter((j) =>
      wanted(company, j),
    );
    const now = new Date();
    const seen: string[] = [];
    for (const j of raw) {
      seen.push(j.externalId);
      const existing = await db.query.jobs.findFirst({ where: and(eq(jobs.companyId, company.id), eq(jobs.externalId, j.externalId)) });
      const values = {
        title: j.title.slice(0, 250),
        description: j.description.slice(0, 20000),
        applyUrl: j.applyUrl,
        location: j.location ?? null,
        remote: j.remote ?? true,
        countries: j.countries ?? [],
        payMin: j.payMin != null ? String(j.payMin) : null,
        payMax: j.payMax != null ? String(j.payMax) : null,
        payUnit: j.payUnit ?? "hour",
        currency: j.currency ?? "USD",
        employmentType: j.employmentType ?? "CONTRACTOR",
        validThrough: j.validThrough ?? null,
        lastSeenAt: now,
        updatedAt: now,
      };
      if (existing) {
        await db
          .update(jobs)
          .set({ ...values, source: "sync", status: existing.status === "hidden" ? "hidden" : "active" })
          .where(eq(jobs.id, existing.id));
        updated++;
      } else {
        const base = slugify(`${j.title} ${company.name}`) || "job";
        const slug = `${base}-${Math.random().toString(36).slice(2, 7)}`;
        await db.insert(jobs).values({
          ...values,
          slug,
          companyId: company.id,
          externalId: j.externalId,
          category: guessCategory(`${j.title} ${j.description.slice(0, 1500)}`),
          postedAt: j.postedAt && !isNaN(j.postedAt.getTime()) ? j.postedAt : now,
          source: "sync",
        });
        created++;
      }
    }
    // Only expire missing jobs when the source answered with a non-empty list (protects against outages).
    if (raw.length > 0) {
      const r = await db
        .update(jobs)
        .set({ status: "expired", updatedAt: now })
        .where(and(eq(jobs.companyId, company.id), eq(jobs.source, "sync"), eq(jobs.status, "active"), notInArray(jobs.externalId, seen)))
        .returning({ id: jobs.id });
      expired = r.length;
    }
    await db.update(syncRuns).set({ finishedAt: new Date(), status: "ok", found: raw.length, created, updated, expired }).where(eq(syncRuns.id, run.id));
    await db
      .update(companies)
      .set({ lastSyncAt: new Date(), lastSyncStatus: raw.length ? "ok" : "ok (0 jobs found)", lastSyncCount: raw.length })
      .where(eq(companies.id, company.id));
    return { company: company.slug, ok: true, found: raw.length, created, updated, expired };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await db.update(syncRuns).set({ finishedAt: new Date(), status: "error", error: msg.slice(0, 500) }).where(eq(syncRuns.id, run.id));
    await db.update(companies).set({ lastSyncAt: new Date(), lastSyncStatus: `error: ${msg.slice(0, 200)}` }).where(eq(companies.id, company.id));
    return { company: company.slug, ok: false, error: msg };
  }
}

/** Expire jobs past their closing date, and synced jobs not seen for 3 days. */
export async function expireStale() {
  const now = new Date();
  const a = await db
    .update(jobs)
    .set({ status: "expired", updatedAt: now })
    .where(and(eq(jobs.status, "active"), isNotNull(jobs.validThrough), lt(jobs.validThrough, now)))
    .returning({ id: jobs.id });
  const b = await db
    .update(jobs)
    .set({ status: "expired", updatedAt: now })
    .where(and(eq(jobs.status, "active"), eq(jobs.source, "sync"), lt(jobs.lastSeenAt, sql`now() - interval '3 days'`)))
    .returning({ id: jobs.id });
  return a.length + b.length;
}

/**
 * Syncs every company with a feed, least recently synced first. Stops starting new
 * companies after `budgetMs` so a serverless cron (max 300s) never times out; the
 * rest are picked up first on the next run.
 */
export async function syncAll({ budgetMs = 240_000 } = {}) {
  const started = Date.now();
  const list = await db.query.companies.findMany({
    where: and(eq(companies.syncEnabled, true), sql`${companies.sourceType} <> 'manual'`),
    orderBy: sql`${companies.lastSyncAt} ASC NULLS FIRST`,
  });
  const results = [];
  for (const c of list) {
    if (Date.now() - started > budgetMs) break;
    results.push(await syncCompany(c));
    await new Promise((r) => setTimeout(r, 1500)); // be polite between sources
  }
  const expired = await expireStale();
  return { results, expired };
}
