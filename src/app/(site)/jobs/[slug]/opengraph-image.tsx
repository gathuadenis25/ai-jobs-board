import { ogCard, ogSize } from "@/lib/og";
import { getJobBySlug } from "@/lib/queries";
import { formatPay } from "@/lib/utils";

export const alt = "Remote AI training job";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) return ogCard({ eyebrow: "Remote AI training job", title: "This role has closed", footer: "See open roles" });
  const pay = formatPay(job.payMin, job.payMax, job.payUnit, job.currency);
  return ogCard({ eyebrow: `${job.company.name} · Remote`, title: job.title, footer: pay ? `${pay} · Apply now` : "Apply now" });
}
