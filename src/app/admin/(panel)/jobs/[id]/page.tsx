import { notFound } from "next/navigation";
import { db } from "@/db";
import { companies, jobs } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { Field, PageHeader, Panel, SavedNotice, Toggle } from "@/components/admin/ui";
import { CATEGORIES } from "@/lib/site";
import { buildReferralUrl } from "@/lib/referral";
import { saveJob } from "../../../actions";

type Params = Promise<{ id: string }>;
type SP = Promise<{ saved?: string }>;

export default async function EditJob({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const isNew = id === "new";
  const [job, comps] = await Promise.all([
    isNew ? null : db.query.jobs.findFirst({ where: eq(jobs.id, Number(id)) }),
    db.query.companies.findMany({ orderBy: [asc(companies.name)] }),
  ]);
  if (!isNew && !job) notFound();
  const company = job ? comps.find((c) => c.id === job.companyId) : null;
  const outbound = job && company ? buildReferralUrl(company, job) : null;

  return (
    <>
      <PageHeader
        title={isNew ? "Add job" : "Edit job"}
        subtitle={
          job && (
            <span className="flex flex-wrap gap-3">
              <a href={`/jobs/${job.slug}`} target="_blank" className="text-brand-600 hover:underline">
                View public page →
              </a>
              {outbound && (
                <span className="truncate text-slate-500">
                  Apply goes to: <span className="font-mono text-xs">{outbound}</span>
                </span>
              )}
            </span>
          )
        }
      />
      <SavedNotice show={saved === "1"} />
      {job?.source === "sync" && (
        <p className="mb-4 rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          This job is synced automatically. The next sync will overwrite the title, description, pay and link. Your summary, category, status and featured flag stay.
        </p>
      )}
      <form action={saveJob} className="space-y-6">
        <input type="hidden" name="id" value={job?.id ?? ""} />
        <Panel title="Job">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title" className="md:col-span-2">
              <input name="title" required defaultValue={job?.title} className="input" />
            </Field>
            <Field label="Company">
              <select name="companyId" required defaultValue={job?.companyId ?? ""} className="input">
                <option value="">Choose…</option>
                {comps.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Category">
              <select name="category" defaultValue={job?.category ?? ""} className="input">
                <option value="">Detect automatically</option>
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Original job link (apply URL)" className="md:col-span-2" hint="Your referral code is added automatically from the company's referral settings.">
              <input name="applyUrl" defaultValue={job?.applyUrl ?? ""} className="input" placeholder="https://" />
            </Field>
            <Field label="Our summary" className="md:col-span-2" hint="2–4 sentences in your own words. Original text helps SEO.">
              <textarea name="summary" rows={3} defaultValue={job?.summary ?? ""} className="input" />
            </Field>
            <Field label="Description" className="md:col-span-2">
              <textarea name="description" rows={10} defaultValue={job?.description ?? ""} className="input" />
            </Field>
          </div>
        </Panel>
        <Panel title="Pay and location">
          <div className="grid gap-4 md:grid-cols-4">
            <Field label="Pay from">
              <input name="payMin" type="number" step="0.01" defaultValue={job?.payMin ?? ""} className="input" />
            </Field>
            <Field label="Pay to">
              <input name="payMax" type="number" step="0.01" defaultValue={job?.payMax ?? ""} className="input" />
            </Field>
            <Field label="Per">
              <select name="payUnit" defaultValue={job?.payUnit ?? "hour"} className="input">
                <option value="hour">hour</option>
                <option value="task">task</option>
                <option value="month">month</option>
                <option value="year">year</option>
              </select>
            </Field>
            <Field label="Currency">
              <input name="currency" defaultValue={job?.currency ?? "USD"} className="input" />
            </Field>
            <Field label="Location text" className="md:col-span-2">
              <input name="location" defaultValue={job?.location ?? ""} className="input" placeholder="Remote" />
            </Field>
            <Field label="Country codes (empty = worldwide)" className="md:col-span-2" hint="e.g. US, CA, GB">
              <input name="countries" defaultValue={job?.countries.join(", ")} className="input" />
            </Field>
            <Field label="Closes on">
              <input name="validThrough" type="date" defaultValue={job?.validThrough ? new Date(job.validThrough).toISOString().slice(0, 10) : ""} className="input" />
            </Field>
            <Field label="Status">
              <select name="status" defaultValue={job?.status ?? "active"} className="input">
                <option value="active">Active</option>
                <option value="hidden">Hidden</option>
                <option value="expired">Expired</option>
              </select>
            </Field>
            <div className="flex items-end gap-6 md:col-span-2">
              <Toggle name="remote" defaultChecked={job?.remote ?? true} label="Remote" />
              <Toggle name="featured" defaultChecked={job?.featured} label="Featured" />
            </div>
          </div>
        </Panel>
        <button className="h-11 rounded-xl bg-brand-600 px-8 font-semibold text-white hover:bg-brand-700">Save job</button>
      </form>
    </>
  );
}
