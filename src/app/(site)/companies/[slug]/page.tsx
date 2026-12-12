import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2, Info, Star, XCircle } from "lucide-react";
import { Badge, Breadcrumbs, Card, Container, EmptyState } from "@/components/ui";
import { CompanyLogo } from "@/components/company-logo";
import { JobCard } from "@/components/job-card";
import { JsonLd } from "@/components/json-ld";
import { getCompanyBySlug, searchJobs } from "@/lib/queries";
import { cachedSettings } from "@/lib/cached";
import { renderMarkdown } from "@/lib/markdown";
import { categoryName, SITE } from "@/lib/site";
import { formatPay } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCompanyBySlug(slug);
  if (!c) return { title: "Platform not found" };
  const year = new Date().getFullYear();
  return {
    title: `${c.name} Review ${year}: Pay, Screening & ${c.openJobs} Open Roles`,
    description: `Is ${c.name} legit? Our review covers pay, screening, payouts and who gets hired, plus ${c.openJobs} open ${c.name} roles.`,
    alternates: { canonical: `/companies/${c.slug}` },
  };
}

export default async function CompanyPage({ params }: { params: Params }) {
  const { slug } = await params;
  const company = await getCompanyBySlug(slug);
  if (!company) notFound();
  const [{ jobs, total }, settings] = await Promise.all([searchJobs({ company: slug, perPage: 50 }), cachedSettings()]);
  const pay = formatPay(company.payLow, company.payHigh);

  return (
    <div className="pb-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: company.name,
          url: company.website ?? `${SITE.url}/companies/${company.slug}`,
          ...(company.logoUrl ? { logo: company.logoUrl } : {}),
        }}
      />
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-10">
          <Breadcrumbs items={[{ name: "Platforms", href: "/companies" }, { name: company.name }]} />
          <div className="flex flex-col gap-6 md:flex-row md:items-center">
            <CompanyLogo name={company.name} logoUrl={company.logoUrl} size={72} />
            <div className="flex-1">
              <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">{company.name} review</h1>
              {company.tagline && <p className="mt-2 max-w-2xl text-slate-600">{company.tagline}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {company.rating && (
                  <Badge tone="amber">
                    <Star className="size-3 fill-amber-500 text-amber-500" /> {Number(company.rating).toFixed(1)} / 5
                  </Badge>
                )}
                {pay && <Badge tone="mint">{pay} on open roles</Badge>}
                <Badge tone="brand">{total} open roles</Badge>
                {company.categories.map((c) => (
                  <Badge key={c}>{categoryName(c)}</Badge>
                ))}
              </div>
            </div>
            <a
              href={`/go/company/${company.slug}`}
              target="_blank"
              rel="sponsored noopener"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-600 px-6 font-semibold text-white shadow-lg shadow-brand-600/25 hover:bg-brand-700"
            >
              Join {company.name} <ArrowUpRight className="size-5" />
            </a>
          </div>
        </Container>
      </section>

      <Container className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {company.description && (
            <Card className="p-6 sm:p-8">
              <div className="prose-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(company.description) }} />
            </Card>
          )}
          {(company.pros.length > 0 || company.cons.length > 0) && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="p-6">
                <h2 className="font-display font-bold text-ink-900">What we like</h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-700">
                  {company.pros.map((p) => (
                    <li key={p} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-mint-500" />
                      {p}
                    </li>
                  ))}
                </ul>
              </Card>
              <Card className="p-6">
                <h2 className="font-display font-bold text-ink-900">Watch out for</h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-700">
                  {company.cons.map((p) => (
                    <li key={p} className="flex gap-2">
                      <XCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />
                      {p}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          )}
          <div>
            <h2 className="mb-4 font-display text-2xl font-bold text-ink-900">Open {company.name} roles</h2>
            {jobs.length ? (
              <div className="grid gap-3">
                {jobs.map((j) => (
                  <JobCard key={j.id} job={j} from={`/companies/${company.slug}`} />
                ))}
              </div>
            ) : (
              <EmptyState title={`No open ${company.name} roles listed right now`}>
                You can still join their talent pool using the button above, or get alerts when roles open.
              </EmptyState>
            )}
          </div>
        </div>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            <h2 className="font-display font-bold text-ink-900">At a glance</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <Row k="Pay on open roles" v={pay ?? "Varies"} />
              <Row k="Open roles" v={String(total)} />
              {company.screeningDifficulty && <Row k="Screening" v={["Easy", "Moderate", "Medium", "Hard", "Very hard"][company.screeningDifficulty - 1]} />}
              {company.paymentMethods && <Row k="Payouts" v={company.paymentMethods} />}
              {company.countryNote && <Row k="Countries" v={company.countryNote} />}
            </dl>
            <p className="mt-5 flex gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              {settings.disclosureShort} We are not affiliated with {company.name}.
            </p>
          </Card>
        </aside>
      </Container>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate-500">{k}</dt>
      <dd className="text-right font-semibold text-slate-800">{v}</dd>
    </div>
  );
}
