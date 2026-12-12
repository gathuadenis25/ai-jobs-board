import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { db } from "@/db";
import { companies } from "@/db/schema";
import { asc } from "drizzle-orm";
import { PageHeader, Panel, Toggle } from "@/components/admin/ui";
import { CompanyLogo } from "@/components/company-logo";
import { buildReferralUrl } from "@/lib/referral";
import { saveReferral } from "../../actions";

export default async function LinksPage() {
  const list = await db.query.companies.findMany({ orderBy: [asc(companies.sortOrder), asc(companies.name)] });
  return (
    <>
      <PageHeader
        title="Referral links"
        subtitle={
          <>
            Change a code or link here and every job from that company uses it right away. Template tokens: <code>{"{job_url}"}</code>, <code>{"{job_url_encoded}"}</code>, <code>{"{external_id}"}</code>, <code>{"{code}"}</code>.
          </>
        }
      />
      <div className="space-y-4">
        {list.map((c) => {
          const sample = buildReferralUrl(c, { applyUrl: "https://example.com/jobs/123", externalId: "123" });
          return (
            <Panel key={c.id}>
              <form action={saveReferral} className="grid gap-4 lg:grid-cols-[220px_1fr]">
                <input type="hidden" name="id" value={c.id} />
                <div className="flex items-start gap-3">
                  <CompanyLogo name={c.name} logoUrl={c.logoUrl} size={40} />
                  <div>
                    <Link href={`/admin/companies/${c.id}`} className="font-display font-bold text-ink-900 hover:text-brand-600">
                      {c.name}
                    </Link>
                    <div className="mt-2">
                      <Toggle name="referralActive" defaultChecked={c.referralActive} label="Use referral" />
                    </div>
                    {c.referralBonusNote && <p className="mt-2 text-xs text-slate-500">{c.referralBonusNote}</p>}
                    {c.referralTermsUrl && (
                      <a href={c.referralTermsUrl} target="_blank" className="mt-1 inline-flex items-center gap-1 text-xs text-brand-600 hover:underline">
                        Program terms <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                </div>
                <div className="grid gap-3 md:grid-cols-[160px_1fr]">
                  <label>
                    <span className="label">Referral code</span>
                    <input name="referralCode" defaultValue={c.referralCode ?? ""} className="input" placeholder="abc123" />
                  </label>
                  <label>
                    <span className="label">Job link template</span>
                    <input name="referralUrlTemplate" defaultValue={c.referralUrlTemplate ?? ""} className="input font-mono text-xs" placeholder="{job_url}?referralCode={code}" />
                  </label>
                  <label className="md:col-span-2">
                    <span className="label">General referral / signup link (used for “Join” buttons and as a fallback)</span>
                    <input name="referralFallbackUrl" defaultValue={c.referralFallbackUrl ?? ""} className="input font-mono text-xs" placeholder="https://platform.com/signup?ref=abc123" />
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
                    <p className="min-w-0 truncate text-xs text-slate-500">
                      Example job link: <span className="font-mono text-slate-700">{sample ?? "—"}</span>
                    </p>
                    <button className="h-9 rounded-lg bg-ink-900 px-4 text-sm font-semibold text-white hover:bg-brand-600">Save</button>
                  </div>
                </div>
              </form>
            </Panel>
          );
        })}
      </div>
    </>
  );
}
