import Link from "next/link";
import { ArrowRight, BadgeCheck, Bell, Bot, ChevronDown, Search, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Badge, ButtonLink, Card, Container, SectionHeading } from "@/components/ui";
import { JobCard } from "@/components/job-card";
import { CompanyLogo } from "@/components/company-logo";
import { SearchBar } from "@/components/search-bar";
import { SubscribeForm } from "@/components/subscribe-form";
import { JsonLd } from "@/components/json-ld";
import { CATEGORY_ICONS } from "@/components/icons";
import { cachedCategoryCounts, cachedCompanies, cachedSettings, cachedStats } from "@/lib/cached";
import { getPublishedPosts, searchJobs } from "@/lib/queries";
import { CATEGORIES, SITE } from "@/lib/site";
import { formatPay } from "@/lib/utils";

const FAQ = [
  {
    q: "What is AI training work?",
    a: "AI companies pay people to write, review and rate the answers their AI models give. Experts check facts, write hard questions, grade code or correct reasoning. The work is remote, flexible and usually paid per hour or per task.",
  },
  {
    q: "How much do AI training jobs pay?",
    a: "Generalist roles often start around $15–$25 an hour. Specialist roles for coders, doctors, lawyers, finance experts and PhDs commonly pay $40–$150+ an hour. Each listing here shows the pay the platform advertises.",
  },
  {
    q: "Can I do these jobs from Kenya, Nigeria, India or the Philippines?",
    a: "Many platforms hire worldwide, but some projects are limited to certain countries. Use the country filter or our country pages to see roles open where you live.",
  },
  {
    q: "Is it free to apply?",
    a: "Yes. Legitimate platforms never charge you to apply or to work. If anyone asks you to pay for a job, it's a scam.",
  },
  {
    q: "How does this site make money?",
    a: "Some apply links are referral links. If a platform hires you through one, it may pay us a bonus. It never costs you anything or lowers your pay.",
  },
];

export default async function HomePage() {
  const [settings, stats, companies, counts, latest, posts] = await Promise.all([
    cachedSettings(),
    cachedStats(),
    cachedCompanies(),
    cachedCategoryCounts(),
    searchJobs({ perPage: 8 }),
    getPublishedPosts(3),
  ]);
  const topPay = [...latest.jobs].filter((j) => j.payMax || j.payMin).slice(0, 3);
  const paying = companies.filter((c) => c.openJobs > 0).slice(0, 6);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebSite", name: SITE.name, url: SITE.url, potentialAction: { "@type": "SearchAction", target: `${SITE.url}/jobs?q={query}`, "query-input": "required name=query" } },
            { "@type": "Organization", name: SITE.name, url: SITE.url },
            { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
          ],
        }}
      />

      {/* Hero */}
      <section className="hero-bg relative overflow-hidden text-white">
        <div className="grid-overlay pointer-events-none absolute inset-0" />
        <Container className="relative grid gap-12 pb-20 pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:pb-28 lg:pt-20">
          <div className="animate-fade-up">
            <Badge tone="dark" className="mb-6 py-1 pl-1.5 pr-3 text-[13px]">
              <span className="relative mr-1 flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-mint-400" />
              </span>
              {stats.open.toLocaleString()} open roles · {stats.newToday} new today
            </Badge>
            <h1 className="font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
              {settings.heroTitle.split(" ").slice(0, -2).join(" ")}{" "}
              <span className="text-gradient">{settings.heroTitle.split(" ").slice(-2).join(" ")}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">{settings.heroSubtitle}</p>
            <div className="mt-8 max-w-2xl">
              <SearchBar />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-slate-400">
              <span>Popular:</span>
              {["coding", "medicine", "languages", "math", "law"].map((s) => (
                <Link key={s} href={`/categories/${s}`} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-200 transition hover:border-white/30 hover:bg-white/10">
                  {CATEGORIES.find((c) => c.slug === s)?.name}
                </Link>
              ))}
            </div>
            <dl className="mt-10 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-8">
              <Stat label="Open roles" value={stats.open.toLocaleString()} />
              <Stat label="Hiring platforms" value={String(stats.companies)} />
              <Stat label="Median pay" value={stats.medianPay ? `$${Math.round(Number(stats.medianPay))}/hr` : "—"} />
            </dl>
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-brand-500/20 to-mint-400/20 blur-2xl" />
            <div className="relative space-y-4">
              {topPay.map((j, i) => (
                <Link
                  key={j.id}
                  href={`/jobs/${j.slug}`}
                  style={{ marginLeft: `${i * 28}px`, animationDelay: `${0.1 + i * 0.12}s` }}
                  className="animate-fade-up flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md transition hover:bg-white/[0.12]"
                >
                  <CompanyLogo name={j.company.name} logoUrl={j.company.logoUrl} size={42} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">{j.title}</p>
                    <p className="text-sm text-slate-400">{j.company.name} · Remote</p>
                  </div>
                  <span className="rounded-lg bg-mint-400/15 px-2.5 py-1 text-sm font-bold text-mint-400">
                    {formatPay(j.payMin, j.payMax, j.payUnit, j.currency)}
                  </span>
                </Link>
              ))}
              <div className="ml-14 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-500/30">
                  <Bot className="size-5 text-brand-200" />
                </span>
                <p className="text-sm text-slate-300">
                  <span className="font-semibold text-white">AI assistant:</span> “Based on your CV, you match 7 open roles paying $50+/hr.”
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Platforms strip */}
      {companies.length > 0 && (
        <section className="border-b border-slate-200 bg-white">
          <Container className="flex flex-col items-center gap-5 py-8 lg:flex-row">
            <p className="shrink-0 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Roles from</p>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 lg:justify-start">
              {companies.slice(0, 10).map((c) => (
                <Link key={c.id} href={`/companies/${c.slug}`} className="flex items-center gap-2 text-slate-500 grayscale transition hover:text-ink-900 hover:grayscale-0">
                  <CompanyLogo name={c.name} logoUrl={c.logoUrl} size={26} />
                  <span className="font-display font-semibold">{c.name}</span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Latest jobs */}
      <section className="py-20">
        <Container>
          <SectionHeading
            eyebrow="Fresh this week"
            title="Latest AI training roles"
            subtitle="Checked against each platform every hour. Closed roles are removed automatically."
            action={
              <ButtonLink href="/jobs" variant="outline">
                Browse all {stats.open.toLocaleString()} jobs <ArrowRight className="size-4" />
              </ButtonLink>
            }
          />
          <div className="grid gap-3">
            {latest.jobs.map((j) => (
              <JobCard key={j.id} job={j} from="/" />
            ))}
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section className="bg-white py-20">
        <Container>
          <SectionHeading eyebrow="Find your field" title="Paid work for every kind of expert" subtitle="Your degree, job or language is worth more than you think. Pick your field." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c) => {
              const Icon = CATEGORY_ICONS[c.icon];
              return (
                <Link
                  key={c.slug}
                  href={`/categories/${c.slug}`}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="size-6" />
                  </span>
                  <span>
                    <span className="block font-semibold text-ink-900">{c.name}</span>
                    <span className="text-sm text-slate-500">{counts[c.slug] ?? 0} open roles</span>
                  </span>
                </Link>
              );
            })}
            <Link href="/tools/job-match" className="flex flex-col justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 p-5 text-white transition hover:shadow-lift">
              <span className="font-semibold">Not sure where you fit?</span>
              <span className="mt-1 inline-flex items-center gap-1 text-sm text-brand-100">
                Take the 60-second job match quiz <ArrowRight className="size-4" />
              </span>
            </Link>
          </div>
        </Container>
      </section>

      {/* How it works + assistant */}
      <section className="py-20">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="How it works" title="From search to first paycheck" />
            <ol className="space-y-6">
              {[
                { icon: Search, t: "Find a role that fits", d: "Filter by field, pay, language and country. Every listing links to the official platform." },
                { icon: Sparkles, t: "Prepare with the AI assistant", d: "Get honest feedback on your profile and learn what each platform's screening looks like." },
                { icon: BadgeCheck, t: "Apply and pass screening", d: "Apply on the platform's own site. Our guides show you how to prepare for each test." },
                { icon: Zap, t: "Work remotely and get paid", d: "Choose your hours. Most platforms pay weekly by PayPal, bank transfer or similar." },
              ].map((s, i) => (
                <li key={i} className="flex gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card ring-1 ring-slate-200">
                    <s.icon className="size-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-ink-900">{s.t}</p>
                    <p className="text-slate-600">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <Card className="relative overflow-hidden bg-ink-900 p-8 text-white">
            <div className="absolute -right-24 -top-24 size-72 rounded-full bg-brand-500/30 blur-3xl" />
            <div className="relative">
              <Badge tone="dark">
                <Sparkles className="size-3" /> New
              </Badge>
              <h3 className="mt-4 font-display text-2xl font-bold">Your AI application assistant</h3>
              <p className="mt-3 text-slate-300">
                Paste your CV or describe your background. The assistant finds the roles you’re most likely to get, explains each platform’s screening, and helps you improve your profile. Honest advice only: it never invents experience.
              </p>
              <div className="mt-6 space-y-3 text-sm">
                <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-brand-600 px-4 py-2.5">I’m a nurse in Nairobi with 5 years of ICU experience. What can I apply for?</div>
                <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-sm bg-white/10 px-4 py-2.5 text-slate-200">
                  You’re a strong fit for medical expert roles. I found 4 open roles that accept applicants from Kenya, paying $30–$60/hr…
                </div>
              </div>
              <ButtonLink href="/assistant" variant="accent" className="mt-8">
                Try the assistant free <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
          </Card>
        </Container>
      </section>

      {/* Platforms */}
      {paying.length > 0 && (
        <section className="bg-white py-20">
          <Container>
            <SectionHeading
              eyebrow="Compare platforms"
              title="Who's hiring right now"
              subtitle="Honest reviews of each platform's pay, screening and payouts."
              action={
                <ButtonLink href="/companies" variant="outline">
                  All platforms <ArrowRight className="size-4" />
                </ButtonLink>
              }
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {paying.map((c) => (
                <Link key={c.id} href={`/companies/${c.slug}`} className="group rounded-2xl border border-slate-200 p-6 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
                  <div className="flex items-center gap-3">
                    <CompanyLogo name={c.name} logoUrl={c.logoUrl} />
                    <div>
                      <p className="font-display font-bold text-ink-900">{c.name}</p>
                      <p className="text-sm text-slate-500">{c.openJobs} open roles</p>
                    </div>
                  </div>
                  {c.tagline && <p className="mt-4 line-clamp-2 text-sm text-slate-600">{c.tagline}</p>}
                  <div className="mt-4 flex items-center justify-between">
                    {c.payLow || c.payHigh ? (
                      <span className="rounded-lg bg-mint-50 px-2.5 py-1 text-sm font-bold text-mint-700">{formatPay(c.payLow, c.payHigh)}</span>
                    ) : (
                      <span />
                    )}
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 group-hover:gap-2">
                      Review <ArrowRight className="size-4 transition-all" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Guides */}
      {posts.length > 0 && (
        <section className="py-20">
          <Container>
            <SectionHeading
              eyebrow="Guides"
              title="Get hired faster"
              action={
                <ButtonLink href="/guides" variant="outline">
                  All guides <ArrowRight className="size-4" />
                </ButtonLink>
              }
            />
            <div className="grid gap-6 md:grid-cols-3">
              {posts.map((p) => (
                <Link key={p.id} href={`/guides/${p.slug}`} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
                  <Badge tone="brand" className="w-fit">{p.category}</Badge>
                  <h3 className="mt-4 font-display text-lg font-bold text-ink-900 group-hover:text-brand-700">{p.title}</h3>
                  {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-slate-600">{p.excerpt}</p>}
                  <span className="mt-auto pt-4 text-sm font-semibold text-brand-600">Read guide →</span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Alerts CTA */}
      <section className="py-10">
        <Container>
          <div className="hero-bg relative overflow-hidden rounded-3xl px-6 py-14 text-white sm:px-12">
            <div className="grid-overlay pointer-events-none absolute inset-0" />
            <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center">
              <div>
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-white/10">
                  <Bell className="size-6 text-mint-400" />
                </span>
                <h2 className="mt-5 font-display text-3xl font-bold">The best roles go fast.</h2>
                <p className="mt-3 max-w-md text-slate-300">Get new, high-paying AI training jobs in your inbox every week, before the projects fill up.</p>
              </div>
              <SubscribeForm dark source="home-cta" />
            </div>
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <Container className="max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Questions people ask" className="text-center sm:block" />
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink-900">
                  {f.q}
                  <ChevronDown className="size-5 shrink-0 text-slate-400 transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500">
            <ShieldCheck className="size-4 text-mint-600" /> We only list platforms that pay. Never pay anyone to get a job.
          </p>
        </Container>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="mt-1 font-display text-2xl font-bold text-white">{value}</dd>
    </div>
  );
}
