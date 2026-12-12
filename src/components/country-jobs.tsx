import Link from "next/link";
import { ShieldCheck, TrendingUp } from "lucide-react";
import { JobCard } from "@/components/job-card";
import { JsonLd } from "@/components/json-ld";
import { Pagination } from "@/components/pagination";
import { SubscribeForm } from "@/components/subscribe-form";
import { Breadcrumbs, Card, Container, EmptyState } from "@/components/ui";
import { searchJobs } from "@/lib/queries";
import { CATEGORIES, REGION_TIPS, type Country } from "@/lib/site";
import { bareName, breadcrumbLd, itemListLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

type Props = {
  country: Country;
  category?: (typeof CATEGORIES)[number];
  page: number;
  sort: "pay" | "newest";
};

export async function CountryJobs({ country: c, category, page, sort }: Props) {
  const name = bareName(c.name);
  const base = `/remote-ai-jobs/${c.slug}${category ? `/${category.slug}` : ""}`;
  const result = await searchJobs({ country: c.code, category: category?.slug, sort, page });
  const field = category ? category.name.replace(/ &.*$/, "").toLowerCase() : "AI training";
  const heading = category ? `Remote ${category.name.toLowerCase()} AI jobs in ${c.name}` : `Remote AI training jobs in ${c.name}`;

  const crumbs = [
    { name: "Jobs", path: "/jobs" },
    { name: `Remote AI jobs in ${name}`, path: `/remote-ai-jobs/${c.slug}` },
    ...(category ? [{ name: category.name, path: base }] : []),
  ];

  return (
    <div className="pb-10">
      <JsonLd data={breadcrumbLd(crumbs)} />
      {result.jobs.length > 0 && <JsonLd data={itemListLd(heading, result.jobs.map((j) => `/jobs/${j.slug}`))} />}
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-10">
          <Breadcrumbs items={crumbs.map((x, i) => (i === crumbs.length - 1 ? { name: x.name } : { name: x.name, href: x.path }))} />
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">{heading}</h1>
          <p className="mt-3 max-w-3xl text-slate-600">
            {result.total} open {field} roles accept applicants from {c.name}, {sort === "pay" ? "best-paying first" : "newest first"}. They include roles open
            worldwide and roles that list {name} specifically. Always confirm eligibility on the platform before applying, because projects change their country lists.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-500">Sort:</span>
            <Link href={base} className={cn("rounded-full px-3 py-1 font-medium", sort === "pay" ? "bg-ink-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
              Best paying
            </Link>
            <Link href={`${base}?sort=newest`} className={cn("rounded-full px-3 py-1 font-medium", sort === "newest" ? "bg-ink-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
              Newest
            </Link>
          </div>
          <nav aria-label={`AI jobs in ${name} by field`} className="mt-5 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/remote-ai-jobs/${c.slug}/${cat.slug}`}
                className={cn(
                  "rounded-full border px-3 py-1 text-sm",
                  category?.slug === cat.slug ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600 hover:border-brand-300 hover:text-brand-700",
                )}
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </Container>
      </section>
      <Container className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          {result.jobs.length ? (
            <div className="grid gap-3">
              {result.jobs.map((j) => (
                <JobCard key={j.id} job={j} from={base} />
              ))}
            </div>
          ) : (
            <EmptyState title={`No ${field} roles open to ${name} right now`}>Get alerts and we’ll tell you when one opens.</EmptyState>
          )}
          <Pagination page={result.page} pages={result.pages} base={base} params={sort === "newest" ? { sort: "newest" } : {}} />
        </div>
        <aside className="space-y-6">
          <Card className="p-5">
            <p className="flex items-center gap-2 font-display font-semibold text-ink-900">
              <TrendingUp className="size-5 text-brand-600" /> AI training work in {name}
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
              {REGION_TIPS[c.region].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Card>
          <Card className="p-5">
            <p className="flex items-center gap-2 font-display font-semibold text-ink-900">
              <ShieldCheck className="size-5 text-mint-600" /> Staying safe
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
              {c.code !== "US" && <li>As a non-US contractor you’ll usually fill in a W-8BEN tax form.</li>}
              <li>Never pay a fee to get hired. Real platforms are free to join.</li>
              <li>Apply on the platform’s own website, not through people who message you.</li>
            </ul>
            <Link href="/guides" className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline">
              Read our guides →
            </Link>
          </Card>
          <Card className="p-5">
            <p className="font-display font-semibold text-ink-900">Alerts for {name}</p>
            <div className="mt-3">
              <SubscribeForm source={`country-${c.slug}`} />
            </div>
          </Card>
        </aside>
      </Container>
    </div>
  );
}
