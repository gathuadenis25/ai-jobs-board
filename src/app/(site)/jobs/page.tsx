import { countryAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { JobCard } from "@/components/job-card";
import { JobFilters } from "@/components/job-filters";
import { Pagination } from "@/components/pagination";
import { SubscribeForm } from "@/components/subscribe-form";
import { Container, EmptyState } from "@/components/ui";
import { cachedCompanies } from "@/lib/cached";
import { searchJobs } from "@/lib/queries";
import { categoryName } from "@/lib/site";

type SP = Promise<Record<string, string | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Object.keys(sp).some((k) => k !== "page" && sp[k]);
  const title = sp.category ? `${categoryName(sp.category)} AI Training Jobs` : "Remote AI Training Jobs";
  return {
    title,
    description: "Browse open, paid AI training and data annotation jobs from top platforms. Filter by field, pay and country.",
    alternates: { canonical: "/jobs", languages: countryAlternates("", "/jobs") },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function JobsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const filters = {
    q: sp.q?.slice(0, 100),
    category: sp.category,
    company: sp.company,
    country: sp.country,
    minPay: sp.minPay ? Number(sp.minPay) : undefined,
    sort: sp.sort === "pay" ? ("pay" as const) : ("newest" as const),
    page: sp.page ? Number(sp.page) : 1,
  };
  const [result, companies] = await Promise.all([searchJobs(filters), cachedCompanies()]);

  return (
    <div className="pb-10">
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-10">
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
            {sp.category ? `${categoryName(sp.category)} jobs` : "Remote AI training jobs"}
          </h1>
          <p className="mt-2 text-slate-600">
            {result.total.toLocaleString()} open {result.total === 1 ? "role" : "roles"}
            {sp.q ? ` matching “${sp.q}”` : ""}. Updated daily.
          </p>
        </Container>
      </section>
      <Container className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <JobFilters values={sp} companies={companies.map((c) => ({ slug: c.slug, name: c.name }))} />
          <div className="hidden rounded-2xl border border-slate-200 bg-white p-5 lg:block">
            <p className="font-display font-semibold text-ink-900">Get these jobs by email</p>
            <p className="mb-3 mt-1 text-sm text-slate-600">New roles every week.</p>
            <SubscribeForm source="jobs-sidebar" defaultCategories={sp.category ? [sp.category] : []} />
          </div>
        </aside>
        <div>
          {result.jobs.length === 0 ? (
            <EmptyState title="No roles match these filters">Try removing a filter, or get alerts when new roles open.</EmptyState>
          ) : (
            <div className="grid gap-3">
              {result.jobs.map((j) => (
                <JobCard key={j.id} job={j} from="/jobs" />
              ))}
            </div>
          )}
          <Pagination
            page={result.page}
            pages={result.pages}
            base="/jobs"
            params={{ q: sp.q, category: sp.category, company: sp.company, country: sp.country, minPay: sp.minPay, sort: sp.sort }}
          />
        </div>
      </Container>
    </div>
  );
}
