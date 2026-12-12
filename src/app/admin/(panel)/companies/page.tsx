import Link from "next/link";
import { Plus } from "lucide-react";
import { getCompanies } from "@/lib/queries";
import { PageHeader } from "@/components/admin/ui";
import { CompanyLogo } from "@/components/company-logo";
import { buttonClass } from "@/components/ui";
import { timeAgo } from "@/lib/utils";
import { toggleCompanyPublished } from "@/app/admin/actions";

export default async function AdminCompanies() {
  const list = await getCompanies({ publishedOnly: false });
  return (
    <>
      <PageHeader
        title="Companies"
        subtitle="Platforms you list, their reviews, referral settings and job sources."
        actions={
          <Link href="/admin/companies/new" className={buttonClass({ size: "sm" })}>
            <Plus className="size-4" /> Add company
          </Link>
        }
      />
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Open jobs</th>
              <th className="px-4 py-3">Referral</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Last sync</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/admin/companies/${c.id}`} className="flex items-center gap-3 font-semibold text-ink-900 hover:text-brand-600">
                    <CompanyLogo name={c.name} logoUrl={c.logoUrl} size={32} />
                    {c.name}
                  </Link>
                </td>
                <td className="px-4 py-3">{c.openJobs}</td>
                <td className="px-4 py-3">
                  {c.referralActive ? <span className="rounded-full bg-mint-50 px-2 py-0.5 text-xs font-semibold text-mint-700">Active</span> : <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">Off</span>}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {c.sourceType}
                  {c.syncEnabled ? "" : c.sourceType !== "manual" ? " (paused)" : ""}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {c.lastSyncAt ? (
                    <>
                      {timeAgo(c.lastSyncAt)}
                      <span className={`block ${c.lastSyncStatus?.startsWith("error") ? "text-rose-600" : ""}`}>{c.lastSyncStatus}</span>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-3">
                  <form action={toggleCompanyPublished}>
                    <input type="hidden" name="id" value={c.id} />
                    <button
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${c.published ? "bg-mint-50 text-mint-700 hover:bg-mint-100" : "bg-amber-50 text-amber-700 hover:bg-amber-100"}`}
                      title={c.published ? "Click to hide from the site" : "Click to publish on the site"}
                    >
                      {c.published ? "Published" : "Hidden"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
