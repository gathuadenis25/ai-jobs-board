import Link from "next/link";
import { ArrowUpRight, Clock, Globe2, MapPin, Star } from "lucide-react";
import { CompanyLogo } from "./company-logo";
import { Badge } from "./ui";
import { categoryName } from "@/lib/site";
import { formatPay, isRecent, timeAgo } from "@/lib/utils";
import type { JobWithCompany } from "@/lib/queries";

export function JobCard({ job, from }: { job: JobWithCompany; from?: string }) {
  const pay = formatPay(job.payMin, job.payMax, job.payUnit, job.currency);
  const isNew = isRecent(job.postedAt);
  return (
    <article className="group relative flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift sm:flex-row sm:items-center">
      <CompanyLogo name={job.company.name} logoUrl={job.company.logoUrl} />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2 text-sm">
          <Link href={`/companies/${job.company.slug}`} className="relative z-10 font-semibold text-slate-700 hover:text-brand-600">
            {job.company.name}
          </Link>
          {job.featured && (
            <Badge tone="amber">
              <Star className="size-3" /> Featured
            </Badge>
          )}
          {isNew && <Badge tone="brand">New</Badge>}
        </div>
        <h3 className="font-display text-lg font-semibold leading-snug text-ink-900">
          <Link href={`/jobs/${job.slug}`} className="after:absolute after:inset-0 group-hover:text-brand-700">
            {job.title}
          </Link>
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-500">
          <Badge>{categoryName(job.category)}</Badge>
          <span className="inline-flex items-center gap-1">
            {job.remote ? <Globe2 className="size-3.5" /> : <MapPin className="size-3.5" />}
            {job.remote ? (job.countries.length ? `Remote · ${job.countries.slice(0, 3).join(", ")}${job.countries.length > 3 ? "…" : ""}` : "Remote · Worldwide") : job.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {timeAgo(job.postedAt)}
          </span>
        </div>
      </div>
      <div className="relative z-10 flex items-center gap-3 sm:flex-col sm:items-end">
        {pay ? (
          <span className="rounded-lg bg-mint-50 px-2.5 py-1 text-sm font-bold text-mint-700">{pay}</span>
        ) : (
          <span className="text-sm text-slate-400">Pay not listed</span>
        )}
        <a
          href={`/go/${job.id}${from ? `?from=${encodeURIComponent(from)}` : ""}`}
          target="_blank"
          rel="sponsored noopener"
          className="inline-flex items-center gap-1 rounded-lg bg-ink-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Apply <ArrowUpRight className="size-4" />
        </a>
      </div>
    </article>
  );
}
