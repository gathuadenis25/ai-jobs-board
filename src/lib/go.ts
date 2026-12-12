import { db } from "@/db";
import { companies, jobs } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getJobById(id: number) {
  const [r] = await db.select({ job: jobs, company: companies }).from(jobs).innerJoin(companies, eq(jobs.companyId, companies.id)).where(eq(jobs.id, id)).limit(1);
  return r ? { ...r.job, company: r.company } : null;
}
