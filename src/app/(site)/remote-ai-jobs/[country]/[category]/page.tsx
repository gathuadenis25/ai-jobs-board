import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CountryJobs } from "@/components/country-jobs";
import { CATEGORIES, COUNTRIES } from "@/lib/site";
import { bareName, countryAlternates } from "@/lib/seo";

type Params = Promise<{ country: string; category: string }>;
type SP = Promise<{ page?: string; sort?: string }>;

function find(country: string, category: string) {
  return { c: COUNTRIES.find((x) => x.slug === country), cat: CATEGORIES.find((x) => x.slug === category) };
}

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SP }): Promise<Metadata> {
  const { country, category } = await params;
  const sp = await searchParams;
  const { c, cat } = find(country, category);
  if (!c || !cat) return {};
  const name = bareName(c.name);
  const field = cat.name.toLowerCase();
  const title = `Remote ${cat.name} AI Jobs in ${name}`;
  const description = `Remote ${field} AI training jobs open to applicants in ${name}, best-paying first. Hourly contract work training AI models, paid in USD.`;
  return {
    title,
    description,
    alternates: { canonical: `/remote-ai-jobs/${country}/${category}`, languages: countryAlternates(`/${category}`, `/categories/${category}`) },
    openGraph: { title, description, url: `/remote-ai-jobs/${country}/${category}`, locale: `en_${c.code}` },
    robots: sp.page || sp.sort ? { index: false, follow: true } : undefined,
  };
}

export default async function CountryCategoryPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { country, category } = await params;
  const sp = await searchParams;
  const { c, cat } = find(country, category);
  if (!c || !cat) notFound();
  return <CountryJobs country={c} category={cat} page={Number(sp.page ?? 1)} sort={sp.sort === "newest" ? "newest" : "pay"} />;
}
