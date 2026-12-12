import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import { Badge, Container } from "@/components/ui";
import { CompanyLogo } from "@/components/company-logo";
import { cachedCompanies } from "@/lib/cached";
import { formatPay } from "@/lib/utils";

export const metadata: Metadata = {
  title: "AI Training Platforms: Reviews, Pay and Open Roles",
  description: "Compare AI training platforms like Mercor, micro1, Outlier, Alignerr and AfterQuery: pay, screening difficulty, payouts and open roles.",
  alternates: { canonical: "/companies" },
};

export default async function CompaniesPage() {
  const companies = await cachedCompanies();
  return (
    <div className="pb-10">
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-10">
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">AI training platforms</h1>
          <p className="mt-2 max-w-2xl text-slate-600">Honest reviews of the companies that pay people to train AI: what they pay, how hard screening is, and how they pay out.</p>
        </Container>
      </section>
      <Container className="mt-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Platform</th>
                <th className="hidden px-5 py-3 md:table-cell">Pay (open roles)</th>
                <th className="hidden px-5 py-3 sm:table-cell">Open roles</th>
                <th className="hidden px-5 py-3 lg:table-cell">Screening</th>
                <th className="hidden px-5 py-3 lg:table-cell">Rating</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companies.map((c) => (
                <tr key={c.id} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <Link href={`/companies/${c.slug}`} className="flex items-center gap-3">
                      <CompanyLogo name={c.name} logoUrl={c.logoUrl} size={40} />
                      <span>
                        <span className="block font-display font-bold text-ink-900">{c.name}</span>
                        {c.tagline && <span className="line-clamp-1 max-w-xs text-xs text-slate-500">{c.tagline}</span>}
                      </span>
                    </Link>
                  </td>
                  <td className="hidden px-5 py-4 md:table-cell">
                    {c.payLow || c.payHigh ? <Badge tone="mint">{formatPay(c.payLow, c.payHigh)}</Badge> : <span className="text-slate-400">—</span>}
                  </td>
                  <td className="hidden px-5 py-4 font-semibold text-ink-900 sm:table-cell">{c.openJobs}</td>
                  <td className="hidden px-5 py-4 lg:table-cell">
                    {c.screeningDifficulty ? <Dots n={c.screeningDifficulty} /> : <span className="text-slate-400">—</span>}
                  </td>
                  <td className="hidden px-5 py-4 lg:table-cell">
                    {c.rating ? (
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star className="size-4 fill-amber-400 text-amber-400" />
                        {Number(c.rating).toFixed(1)}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/companies/${c.slug}`} className="font-semibold text-brand-600 hover:underline">
                      Review →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </div>
  );
}

function Dots({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-1" title={`${n} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`size-2 rounded-full ${i <= n ? "bg-brand-500" : "bg-slate-200"}`} />
      ))}
    </span>
  );
}
