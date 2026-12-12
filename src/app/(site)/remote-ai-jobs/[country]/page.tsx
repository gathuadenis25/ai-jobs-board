import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { JobCard } from "@/components/job-card";
import { Pagination } from "@/components/pagination";
import { SubscribeForm } from "@/components/subscribe-form";
import { Breadcrumbs, Card, Container, EmptyState } from "@/components/ui";
import { searchJobs } from "@/lib/queries";
import { COUNTRIES } from "@/lib/site";

type Params = Promise<{ country: string }>;
type SP = Promise<{ page?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { country } = await params;
  const c = COUNTRIES.find((x) => x.slug === country);
  if (!c) return {};
  const name = c.name.replace(/^the /, "");
  return {
    title: `Remote AI Training Jobs in ${name} That Pay in USD`,
    description: `Open remote AI training jobs you can apply for from ${name}. Paid in USD, updated hourly, with tips on payouts and eligibility.`,
    alternates: { canonical: `/remote-ai-jobs/${country}` },
  };
}

export default async function CountryPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { country } = await params;
  const sp = await searchParams;
  const c = COUNTRIES.find((x) => x.slug === country);
  if (!c) notFound();
  const result = await searchJobs({ country: c.code, page: Number(sp.page ?? 1) });
  return (
    <div className="pb-10">
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-10">
          <Breadcrumbs items={[{ name: "Jobs", href: "/jobs" }, { name: `Remote AI jobs in ${c.name.replace(/^the /, "")}` }]} />
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">Remote AI training jobs in {c.name}</h1>
          <p className="mt-3 max-w-3xl text-slate-600">
            {result.total} open roles accept applicants from {c.name}. These include roles open worldwide and roles that list {c.name} specifically.
            Always confirm eligibility on the platform before applying, because some projects change their country lists.
          </p>
        </Container>
      </section>
      <Container className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          {result.jobs.length ? (
            <div className="grid gap-3">
              {result.jobs.map((j) => (
                <JobCard key={j.id} job={j} from={`/remote-ai-jobs/${country}`} />
              ))}
            </div>
          ) : (
            <EmptyState title={`No roles open to ${c.name} right now`}>Get alerts and we’ll tell you when one opens.</EmptyState>
          )}
          <Pagination page={result.page} pages={result.pages} base={`/remote-ai-jobs/${country}`} params={{}} />
        </div>
        <aside className="space-y-6">
          <Card className="p-5">
            <p className="flex items-center gap-2 font-display font-semibold text-ink-900">
              <ShieldCheck className="size-5 text-mint-600" /> Getting paid from {c.name.replace(/^the /, "")}
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
              <li>Most platforms pay through PayPal, Payoneer, Wise, Stripe or bank transfer. Check which one works where you live before you start.</li>
              <li>You’ll usually fill in a W-8BEN tax form as a non-US contractor.</li>
              <li>Never pay a fee to get hired. Real platforms are free.</li>
            </ul>
            <Link href="/guides" className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline">
              Read our guides →
            </Link>
          </Card>
          <Card className="p-5">
            <p className="font-display font-semibold text-ink-900">Alerts for {c.name.replace(/^the /, "")}</p>
            <div className="mt-3">
              <SubscribeForm source={`country-${country}`} />
            </div>
          </Card>
        </aside>
      </Container>
    </div>
  );
}
