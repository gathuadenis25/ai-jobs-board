import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/db";
import { companies, jobs } from "@/db/schema";
import { and, desc, eq, ilike, sql, type SQL } from "drizzle-orm";
import { PageHeader } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui";
import { Pagination } from "@/components/pagination";
import { categoryName } from "@/lib/site";
import { formatPay, timeAgo } from "@/lib/utils";
import { deleteDemoJobs, jobBulk } from "../../actions";

type SP = Promise<{ q?: string; status?: string; company?: string; page?: string }>;

export default async function AdminJobs({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1));
  const w: SQL[] = [];
  if (sp.q) w.push(ilike(jobs.title, `%${sp.q}%`));
  if (sp.status) w.push(eq(jobs.status, sp.status));
  if (sp.company) w.push(eq(jobs.companyId, Number(sp.company)));
  const where = w.length ? and(...w) : undefined;
  const [rows, [{ count }], comps, [{ demo }]] = await Promise.all([
    db
      .select({ job: jobs, company: companies.name, clicks: sql<number>`(SELECT count(*)::int FROM clicks c WHERE c.job_id = ${jobs.id})` })
      .from(jobs)
      .innerJoin(companies, eq(jobs.companyId, companies.id))
      .where(where)
      .orderBy(desc(jobs.postedAt))
      .limit(50)
      .offset((page - 1) * 50),
    db.select({ count: sql<number>`count(*)::int` }).from(jobs).where(where),
    db.query.companies.findMany({ columns: { id: true, name: true } }),
    db.select({ demo: sql<number>`count(*)::int` }).from(jobs).where(eq(jobs.source, "demo")),
  ]);

  return (
    <>
      <PageHeader
        title="Jobs"
        subtitle={`${count} jobs. Synced jobs update automatically; you can hide, feature or edit any of them.`}
        actions={
          <>
            {demo > 0 && (
              <form action={deleteDemoJobs}>
                <button className={buttonClass({ variant: "outline", size: "sm" })}>Delete {demo} demo jobs</button>
              </form>
            )}
            <Link href="/admin/jobs/new" className={buttonClass({ size: "sm" })}>
              <Plus className="size-4" /> Add job
            </Link>
          </>
        }
      />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search titles" className="input max-w-xs" />
        <select name="status" defaultValue={sp.status ?? ""} className="input max-w-40">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="hidden">Hidden</option>
          <option value="expired">Expired</option>
        </select>
        <select name="company" defaultValue={sp.company ?? ""} className="input max-w-52">
          <option value="">All companies</option>
          {comps.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button className={buttonClass({ variant: "dark", size: "sm" })}>Filter</button>
      </form>
      <form action={jobBulk}>
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500">With selected:</span>
          {[
            ["active", "Activate"],
            ["hidden", "Hide"],
            ["expired", "Mark expired"],
            ["feature", "Feature"],
            ["unfeature", "Unfeature"],
            ["delete", "Delete"],
          ].map(([v, l]) => (
            <button key={v} name="action" value={v} className={`rounded-lg border px-3 py-1.5 font-medium ${v === "delete" ? "border-rose-200 text-rose-600 hover:bg-rose-50" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
              {l}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="w-8 px-4 py-3" />
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Pay</th>
                <th className="px-4 py-3">Clicks</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Posted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ job, company, clicks }) => (
                <tr key={job.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5">
                    <input type="checkbox" name="ids" value={job.id} className="accent-brand-600" />
                  </td>
                  <td className="max-w-sm px-4 py-2.5">
                    <Link href={`/admin/jobs/${job.id}`} className="font-medium text-ink-900 hover:text-brand-600">
                      {job.title}
                    </Link>
                    <span className="ml-2 text-xs text-slate-400">{job.source}</span>
                    {job.featured && <span className="ml-2 rounded bg-amber-50 px-1.5 text-[10px] font-semibold text-amber-700">featured</span>}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{company}</td>
                  <td className="px-4 py-2.5 text-slate-600">{categoryName(job.category)}</td>
                  <td className="px-4 py-2.5 text-mint-700">{formatPay(job.payMin, job.payMax, job.payUnit, job.currency) ?? "—"}</td>
                  <td className="px-4 py-2.5">{clicks}</td>
                  <td className="px-4 py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${job.status === "active" ? "bg-mint-50 text-mint-700" : job.status === "hidden" ? "bg-slate-100 text-slate-600" : "bg-amber-50 text-amber-700"}`}>{job.status}</span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">{timeAgo(job.postedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </form>
      <Pagination page={page} pages={Math.ceil(count / 50)} base="/admin/jobs" params={{ q: sp.q, status: sp.status, company: sp.company }} />
    </>
  );
}
