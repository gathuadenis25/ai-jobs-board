import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowUpRight, CalendarDays, CheckCircle2, Globe2, Info, Sparkles, Star, Wallet } from "lucide-react";
import { Badge, Breadcrumbs, Card, Container } from "@/components/ui";
import { CompanyLogo } from "@/components/company-logo";
import { JobCard } from "@/components/job-card";
import { JsonLd } from "@/components/json-ld";
import { SubscribeForm } from "@/components/subscribe-form";
import { getJobBySlug, getSimilarJobs } from "@/lib/queries";
import { cachedSettings } from "@/lib/cached";
import { categoryName, COUNTRIES, SITE } from "@/lib/site";
import { formatPay, timeAgo } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job || job.status === "hidden") return { title: "Job not found" };
  const pay = formatPay(job.payMin, job.payMax, job.payUnit, job.currency);
  const title = `${job.title} at ${job.company.name}${pay ? ` (${pay})` : ""}`;
  const description = (job.summary || job.description || `${job.title} — remote AI training role at ${job.company.name}.`).slice(0, 155);
  return {
    title,
    description,
    alternates: { canonical: `/jobs/${job.slug}` },
    robots: job.status === "expired" ? { index: false, follow: true } : undefined,
    openGraph: { title, description, type: "article" },
  };
}

export default async function JobPage({ params }: { params: Params }) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job || job.status === "hidden" || !job.company.published) notFound();
  const [similar, settings] = await Promise.all([getSimilarJobs(job), cachedSettings()]);
  const pay = formatPay(job.payMin, job.payMax, job.payUnit, job.currency);
  const expired = job.status === "expired";
  const countryNames = job.countries.map((c) => COUNTRIES.find((x) => x.code === c)?.name.replace(/^the /, "") ?? c);
  const posted = new Date(job.postedAt);
  const validThrough = job.validThrough ? new Date(job.validThrough) : new Date(posted.getTime() + 1000 * 60 * 60 * 24 * 60);

  const jsonLd = expired
    ? null
    : {
        "@context": "https://schema.org",
        "@type": "JobPosting",
        title: job.title,
        description: `<p>${(job.summary ? job.summary + "\n\n" : "") + (job.description ?? job.title)}</p>`.replace(/\n/g, "<br/>"),
        datePosted: posted.toISOString(),
        validThrough: validThrough.toISOString(),
        employmentType: job.employmentType,
        identifier: { "@type": "PropertyValue", name: job.company.name, value: job.externalId ?? String(job.id) },
        hiringOrganization: {
          "@type": "Organization",
          name: job.company.name,
          ...(job.company.website ? { sameAs: job.company.website } : {}),
          ...(job.company.logoUrl ? { logo: job.company.logoUrl } : {}),
        },
        ...(job.remote
          ? {
              jobLocationType: "TELECOMMUTE",
              ...(job.countries.length
                ? { applicantLocationRequirements: job.countries.map((c) => ({ "@type": "Country", name: c })) }
                : {}),
            }
          : { jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location ?? "" } } }),
        ...(job.payMin || job.payMax
          ? {
              baseSalary: {
                "@type": "MonetaryAmount",
                currency: job.currency,
                value: {
                  "@type": "QuantitativeValue",
                  ...(job.payMin ? { minValue: Number(job.payMin) } : {}),
                  ...(job.payMax ? { maxValue: Number(job.payMax) } : {}),
                  unitText: job.payUnit === "hour" ? "HOUR" : job.payUnit === "year" ? "YEAR" : job.payUnit === "month" ? "MONTH" : "HOUR",
                },
              },
            }
          : {}),
        directApply: false,
        url: `${SITE.url}/jobs/${job.slug}`,
      };

  return (
    <div className="pb-10">
      {jsonLd && <JsonLd data={jsonLd} />}
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-8">
          <Breadcrumbs
            items={[
              { name: "Jobs", href: "/jobs" },
              { name: categoryName(job.category), href: `/categories/${job.category}` },
              { name: job.title },
            ]}
          />
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            <CompanyLogo name={job.company.name} logoUrl={job.company.logoUrl} size={64} />
            <div className="flex-1">
              <Link href={`/companies/${job.company.slug}`} className="font-semibold text-brand-600 hover:underline">
                {job.company.name}
              </Link>
              <h1 className="mt-1 font-display text-3xl font-extrabold leading-tight text-ink-900 sm:text-4xl">{job.title}</h1>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="brand">{categoryName(job.category)}</Badge>
                {pay && <Badge tone="mint">{pay}</Badge>}
                <Badge>{job.remote ? "Remote" : job.location}</Badge>
                <Badge>Contract</Badge>
                {job.featured && (
                  <Badge tone="amber">
                    <Star className="size-3" /> Featured
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {expired && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
              <AlertTriangle className="mt-0.5 size-5 shrink-0" />
              <div>
                <p className="font-semibold">This role has closed.</p>
                <p className="text-sm">It’s no longer accepting applications. See similar open roles below, or get alerts for new ones.</p>
              </div>
            </div>
          )}
          <Card className="p-6 sm:p-8">
            <dl className="grid gap-5 sm:grid-cols-3">
              <Fact icon={Wallet} label="Pay" value={pay ?? "Not listed"} />
              <Fact icon={Globe2} label="Open to" value={job.remote ? (countryNames.length ? countryNames.join(", ") : "Worldwide (check eligibility)") : job.location ?? "—"} />
              <Fact icon={CalendarDays} label="Posted" value={timeAgo(job.postedAt)} />
            </dl>
          </Card>

          {job.summary && (
            <Card className="border-brand-100 bg-brand-50/40 p-6 sm:p-8">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-900">
                <Sparkles className="size-5 text-brand-600" /> Our summary
              </h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-700">{job.summary}</p>
            </Card>
          )}

          <Card className="p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink-900">About this role</h2>
            <div className="prose-content whitespace-pre-line-content mt-4">{job.description || "See the full description on the platform’s website."}</div>
          </Card>

          <Card className="p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink-900">How to stand out</h2>
            <ul className="mt-4 space-y-3 text-slate-700">
              {[
                "Fill in your profile completely and honestly. Platforms check credentials.",
                "Set aside quiet, focused time for the screening test. Most can only be taken once.",
                "Never use AI tools to answer assessments. Platforms detect it and ban accounts.",
                "Read the platform’s guidelines carefully before your first task. Quality scores decide who gets more work.",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-mint-500" />
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/assistant" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
              <Sparkles className="size-4" /> Ask the AI assistant if you’re a good fit
            </Link>
          </Card>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            {pay && <p className="font-display text-2xl font-extrabold text-mint-600">{pay}</p>}
            <p className="mt-1 text-sm text-slate-500">at {job.company.name}</p>
            {expired ? (
              <Link href={`/jobs?category=${job.category}`} className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-ink-900 font-semibold text-white">
                See open roles
              </Link>
            ) : (
              <a
                href={`/go/${job.id}?from=${encodeURIComponent(`/jobs/${job.slug}`)}`}
                target="_blank"
                rel="sponsored noopener"
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
              >
                Apply on {job.company.name} <ArrowUpRight className="size-5" />
              </a>
            )}
            <p className="mt-3 flex gap-2 text-xs leading-relaxed text-slate-500">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              {settings.disclosureShort}
            </p>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <CompanyLogo name={job.company.name} logoUrl={job.company.logoUrl} size={40} />
              <div>
                <p className="font-display font-bold text-ink-900">{job.company.name}</p>
                {job.company.rating && (
                  <p className="flex items-center gap-1 text-sm text-slate-500">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" /> {Number(job.company.rating).toFixed(1)} our rating
                  </p>
                )}
              </div>
            </div>
            {job.company.tagline && <p className="mt-3 text-sm text-slate-600">{job.company.tagline}</p>}
            <dl className="mt-4 space-y-2 text-sm">
              {job.company.paymentMethods && <Row k="Payouts" v={job.company.paymentMethods} />}
              {job.company.countryNote && <Row k="Countries" v={job.company.countryNote} />}
              {job.company.screeningDifficulty && <Row k="Screening" v={["Easy", "Moderate", "Medium", "Hard", "Very hard"][job.company.screeningDifficulty - 1]} />}
            </dl>
            <Link href={`/companies/${job.company.slug}`} className="mt-4 inline-block text-sm font-semibold text-brand-600 hover:underline">
              Read our {job.company.name} review →
            </Link>
          </Card>
          <Card className="p-6">
            <p className="font-display font-semibold text-ink-900">Get similar roles by email</p>
            <div className="mt-3">
              <SubscribeForm source="job-page" defaultCategories={[job.category]} />
            </div>
          </Card>
        </aside>
      </Container>

      {similar.length > 0 && (
        <Container className="mt-14">
          <h2 className="mb-5 font-display text-2xl font-bold text-ink-900">Similar roles</h2>
          <div className="grid gap-3">
            {similar.map((j) => (
              <JobCard key={j.id} job={j} from={`/jobs/${job.slug}`} />
            ))}
          </div>
        </Container>
      )}
    </div>
  );
}

function Fact({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
        <Icon className="size-5" />
      </span>
      <div>
        <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
        <dd className="font-semibold text-ink-900">{value}</dd>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate-500">{k}</dt>
      <dd className="text-right font-medium text-slate-800">{v}</dd>
    </div>
  );
}
