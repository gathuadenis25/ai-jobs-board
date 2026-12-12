import { db } from "@/db";
import { companies, syncRuns } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { PageHeader, Panel } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui";
import { timeAgo } from "@/lib/utils";
import { runSync } from "../../actions";

export default async function SyncPage() {
  const runs = await db
    .select({ run: syncRuns, company: companies.name })
    .from(syncRuns)
    .leftJoin(companies, eq(syncRuns.companyId, companies.id))
    .orderBy(desc(syncRuns.startedAt))
    .limit(60);
  const sources = await db.query.companies.findMany();
  const active = sources.filter((s) => s.syncEnabled && s.sourceType !== "manual");
  return (
    <>
      <PageHeader
        title="Job sync"
        subtitle={`${active.length} companies sync automatically (daily on Vercel Hobby, or hourly with the GitHub Action). Closed jobs are marked expired when they disappear from the source.`}
        actions={
          <form action={runSync}>
            <button className={buttonClass({ size: "sm" })}>Run all now</button>
          </form>
        }
      />
      <Panel title="Recent runs">
        {runs.length === 0 ? (
          <p className="text-sm text-slate-500">No sync runs yet. Set a source on a company and press “Run all now”.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="pb-2">Company</th>
                <th className="pb-2">When</th>
                <th className="pb-2">Result</th>
                <th className="pb-2 text-right">Found</th>
                <th className="pb-2 text-right">New</th>
                <th className="pb-2 text-right">Updated</th>
                <th className="pb-2 text-right">Expired</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {runs.map(({ run, company }) => (
                <tr key={run.id}>
                  <td className="py-2 font-medium">{company ?? "—"}</td>
                  <td className="py-2 text-slate-500">{timeAgo(run.startedAt)}</td>
                  <td className="py-2">
                    {run.status === "ok" ? (
                      <span className="text-mint-700">OK</span>
                    ) : run.status === "error" ? (
                      <span className="text-rose-600" title={run.error ?? ""}>
                        Error: {run.error?.slice(0, 80)}
                      </span>
                    ) : (
                      <span className="text-slate-500">Running…</span>
                    )}
                  </td>
                  <td className="py-2 text-right">{run.found}</td>
                  <td className="py-2 text-right">{run.created}</td>
                  <td className="py-2 text-right">{run.updated}</td>
                  <td className="py-2 text-right">{run.expired}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </>
  );
}
