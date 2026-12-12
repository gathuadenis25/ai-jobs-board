import { notFound } from "next/navigation";
import { db } from "@/db";
import { companies } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Field, PageHeader, Panel, SavedNotice, Toggle } from "@/components/admin/ui";
import { CATEGORIES } from "@/lib/site";
import { SOURCE_TYPES } from "@/lib/sources";
import { deleteCompany, runSync, saveCompany } from "../../../actions";

type Params = Promise<{ id: string }>;
type SP = Promise<{ saved?: string }>;

export default async function EditCompany({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const isNew = id === "new";
  const c = isNew ? null : await db.query.companies.findFirst({ where: eq(companies.id, Number(id)) });
  if (!isNew && !c) notFound();

  return (
    <>
      <PageHeader
        title={isNew ? "Add company" : c!.name}
        subtitle={!isNew && <a href={`/companies/${c!.slug}`} target="_blank" className="text-brand-600 hover:underline">View public page →</a>}
        actions={
          !isNew && c!.sourceType !== "manual" ? (
            <form action={runSync}>
              <input type="hidden" name="id" value={c!.id} />
              <button className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Sync jobs now</button>
            </form>
          ) : null
        }
      />
      <SavedNotice show={saved === "1"} />
      <form action={saveCompany} className="space-y-6">
        <input type="hidden" name="id" value={c?.id ?? ""} />
        <Panel title="Profile">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Name">
              <input name="name" required defaultValue={c?.name} className="input" />
            </Field>
            <Field label="URL slug" hint="Leave empty to generate from the name.">
              <input name="slug" defaultValue={c?.slug} className="input" />
            </Field>
            <Field label="Website">
              <input name="website" defaultValue={c?.website ?? ""} className="input" placeholder="https://" />
            </Field>
            <Field label="Logo URL" hint="Square image. Leave empty for a coloured initial.">
              <input name="logoUrl" defaultValue={c?.logoUrl ?? ""} className="input" placeholder="https://…/logo.png" />
            </Field>
            <Field label="Tagline" className="md:col-span-2">
              <input name="tagline" defaultValue={c?.tagline ?? ""} className="input" />
            </Field>
            <Field label="Review (markdown)" className="md:col-span-2" hint="Your own honest review. Use ## for headings.">
              <textarea name="description" rows={10} defaultValue={c?.description ?? ""} className="input font-mono text-xs" />
            </Field>
            <Field label="Pros (one per line)">
              <textarea name="pros" rows={4} defaultValue={c?.pros.join("\n")} className="input" />
            </Field>
            <Field label="Cons (one per line)">
              <textarea name="cons" rows={4} defaultValue={c?.cons.join("\n")} className="input" />
            </Field>
            <Field label="Countries note">
              <input name="countryNote" defaultValue={c?.countryNote ?? ""} className="input" placeholder="Worldwide; some projects US-only" />
            </Field>
            <Field label="Payout methods">
              <input name="paymentMethods" defaultValue={c?.paymentMethods ?? ""} className="input" placeholder="PayPal, bank transfer" />
            </Field>
            <Field label="Screening difficulty (1 easy – 5 very hard)">
              <input name="screeningDifficulty" type="number" min={1} max={5} defaultValue={c?.screeningDifficulty ?? ""} className="input" />
            </Field>
            <Field label="Our rating (0–5)">
              <input name="rating" type="number" step="0.1" min={0} max={5} defaultValue={c?.rating ?? ""} className="input" />
            </Field>
            <div className="md:col-span-2">
              <span className="label">Categories</span>
              <div className="flex flex-wrap gap-3">
                {CATEGORIES.map((cat) => (
                  <label key={cat.slug} className="inline-flex items-center gap-1.5 text-sm">
                    <input type="checkbox" name="categories" value={cat.slug} defaultChecked={c?.categories.includes(cat.slug)} className="accent-brand-600" />
                    {cat.name}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-6 md:col-span-2">
              <Toggle name="published" defaultChecked={c?.published ?? true} label="Published" />
              <Toggle name="featured" defaultChecked={c?.featured} label="Featured" />
              <Field label="Sort order" className="w-32">
                <input name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 100} className="input" />
              </Field>
            </div>
          </div>
        </Panel>

        <Panel title="Referral program">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Toggle name="referralActive" defaultChecked={c?.referralActive} label="Send applicants through my referral link" />
            </div>
            <Field label="Referral code">
              <input name="referralCode" defaultValue={c?.referralCode ?? ""} className="input" />
            </Field>
            <Field label="Job link template" hint="e.g. {job_url}?referralCode={code}. Leave empty to always use the general link.">
              <input name="referralUrlTemplate" defaultValue={c?.referralUrlTemplate ?? ""} className="input font-mono text-xs" />
            </Field>
            <Field label="General referral / signup link" className="md:col-span-2">
              <input name="referralFallbackUrl" defaultValue={c?.referralFallbackUrl ?? ""} className="input font-mono text-xs" />
            </Field>
            <Field label="What I earn (private note)">
              <input name="referralBonusNote" defaultValue={c?.referralBonusNote ?? ""} className="input" placeholder="20% of earnings, capped at 4× hourly rate" />
            </Field>
            <Field label="Program terms URL">
              <input name="referralTermsUrl" defaultValue={c?.referralTermsUrl ?? ""} className="input" />
            </Field>
            <Field label="Rules to respect (private note)" className="md:col-span-2">
              <textarea name="referralTermsNotes" rows={3} defaultValue={c?.referralTermsNotes ?? ""} className="input" placeholder="No brand-name ads. Don't imply we're their recruiter." />
            </Field>
            <Field label="Terms last checked">
              <input name="termsCheckedAt" type="date" defaultValue={c?.termsCheckedAt ?? ""} className="input" />
            </Field>
          </div>
        </Panel>

        <Panel title="Job source">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Source type">
              <select name="sourceType" defaultValue={c?.sourceType ?? "manual"} className="input">
                {SOURCE_TYPES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Board token" hint="Greenhouse: boards.greenhouse.io/<token> · Lever: jobs.lever.co/<token> · Ashby: jobs.ashbyhq.com/<token>">
              <input name="sourceToken" defaultValue={c?.sourceToken ?? ""} className="input" />
            </Field>
            <Field label="Careers page URL (for web page sources)" className="md:col-span-2">
              <input name="sourceUrl" defaultValue={c?.sourceUrl ?? ""} className="input" />
            </Field>
            <Field
              label="Advanced settings (JSON)"
              className="md:col-span-2"
              hint={<>Optional. Filters: {"{\"include\":\"expert|trainer\"}"}, {"{\"exclude\":\"sales|recruiter\"}"}, {"{\"onlyTraining\":\"true\"}"}. Web pages without job data: {"{\"item\":\".job\",\"title\":\"h3\",\"link\":\"a\"}"}.</>}
            >
              <textarea name="sourceConfig" rows={3} defaultValue={c?.sourceConfig ? JSON.stringify(c.sourceConfig) : ""} className="input font-mono text-xs" />
            </Field>
            <Toggle name="syncEnabled" defaultChecked={c?.syncEnabled} label="Sync automatically every hour" />
            {c?.lastSyncStatus && <p className="text-sm text-slate-500">Last sync: {c.lastSyncStatus}</p>}
          </div>
        </Panel>

        <div className="flex items-center justify-between">
          <button className="h-11 rounded-xl bg-brand-600 px-8 font-semibold text-white hover:bg-brand-700">Save company</button>
        </div>
      </form>
      {!isNew && (
        <form action={deleteCompany} className="mt-10 border-t border-slate-200 pt-6">
          <input type="hidden" name="id" value={c!.id} />
          <p className="mb-2 text-sm text-slate-500">To delete this company and all its jobs, type DELETE and press the button.</p>
          <div className="flex gap-2">
            <input name="confirm" required pattern="DELETE" className="input max-w-40" placeholder="DELETE" />
            <button className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-700">Delete company</button>
          </div>
        </form>
      )}
    </>
  );
}
