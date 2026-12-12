import type { Company, Job } from "@/db/schema";

/**
 * Builds the outbound link for a job, swapping in the referral link when one is configured.
 * Template tokens: {job_url} {job_url_encoded} {external_id} {code}
 */
export function buildReferralUrl(company: Company, job?: Pick<Job, "applyUrl" | "externalId"> | null): string | null {
  const jobUrl = job?.applyUrl ?? null;
  if (company.referralActive) {
    if (company.referralUrlTemplate && (jobUrl || !company.referralUrlTemplate.includes("{job_url"))) {
      let url = company.referralUrlTemplate
        .replaceAll("{job_url_encoded}", encodeURIComponent(jobUrl ?? ""))
        .replaceAll("{job_url}", jobUrl ?? "")
        .replaceAll("{external_id}", encodeURIComponent(job?.externalId ?? ""))
        .replaceAll("{code}", encodeURIComponent(company.referralCode ?? ""));
      // If the job URL already had a query string, turn a second "?" into "&".
      const first = url.indexOf("?");
      if (first !== -1) url = url.slice(0, first + 1) + url.slice(first + 1).replaceAll("?", "&");
      if (/^https?:\/\//.test(url)) return url;
    }
    if (company.referralFallbackUrl) return company.referralFallbackUrl;
  }
  return jobUrl ?? company.referralFallbackUrl ?? company.website ?? null;
}

export function isReferralLink(company: Company) {
  return company.referralActive && Boolean(company.referralUrlTemplate || company.referralFallbackUrl);
}
