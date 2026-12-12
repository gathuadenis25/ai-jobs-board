import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CountryJobs } from "@/components/country-jobs";
import { COUNTRIES } from "@/lib/site";
import { bareName, countryAlternates } from "@/lib/seo";

type Params = Promise<{ country: string }>;
type SP = Promise<{ page?: string; sort?: string }>;

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SP }): Promise<Metadata> {
  const { country } = await params;
  const sp = await searchParams;
  const c = COUNTRIES.find((x) => x.slug === country);
  if (!c) return {};
  const name = bareName(c.name);
  const title = `Remote AI Training Jobs in ${name} (Paid in USD)`;
  const description = `The best-paying remote AI training jobs open to applicants in ${name}: coding, medicine, law, finance, maths, writing and language roles. Updated daily.`;
  return {
    title,
    description,
    keywords: [`AI training jobs ${name}`, `remote AI jobs ${name}`, `AI trainer jobs ${name}`, `work from home AI jobs ${name}`, `data annotation jobs ${name}`],
    alternates: { canonical: `/remote-ai-jobs/${country}`, languages: countryAlternates("", "/jobs") },
    openGraph: { title, description, url: `/remote-ai-jobs/${country}`, locale: `en_${c.code}` },
    robots: sp.page || sp.sort ? { index: false, follow: true } : undefined,
  };
}

export default async function CountryPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { country } = await params;
  const sp = await searchParams;
  const c = COUNTRIES.find((x) => x.slug === country);
  if (!c) notFound();
  return <CountryJobs country={c} page={Number(sp.page ?? 1)} sort={sp.sort === "newest" ? "newest" : "pay"} />;
}
