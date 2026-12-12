import { countryAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobCard } from "@/components/job-card";
import { Pagination } from "@/components/pagination";
import { SubscribeForm } from "@/components/subscribe-form";
import { Breadcrumbs, Card, Container, EmptyState } from "@/components/ui";
import { CATEGORY_ICONS } from "@/components/icons";
import { searchJobs } from "@/lib/queries";
import { CATEGORIES } from "@/lib/site";

type Params = Promise<{ slug: string }>;
type SP = Promise<{ page?: string }>;

const INTROS: Record<string, string> = {
  coding: "AI labs need working engineers to write, review and grade code. If you can read and fix code in Python, JavaScript, Java, C++, Go or SQL, these roles pay some of the best rates in AI training.",
  math: "Math experts write hard problems, check step-by-step reasoning and catch the mistakes models make. A strong degree or competition background helps.",
  science: "Physics, chemistry and biology experts create graduate-level questions and check scientific reasoning. PhDs and advanced students are in demand.",
  medicine: "Doctors, nurses, pharmacists and other clinicians review medical answers for safety and accuracy. Licensed professionals earn premium rates.",
  law: "Lawyers and legal professionals check legal reasoning, write case questions and review contracts produced by AI.",
  finance: "Accountants, analysts, bankers and consultants help AI models get numbers, models and business advice right.",
  writing: "Writers and editors improve the tone, clarity and accuracy of AI answers, and write examples models learn from.",
  languages: "Native speakers and translators help AI work well in their language. Many projects are open worldwide and need less common languages too.",
  "audio-video": "Voice, audio and video projects need people to record, transcribe or rate speech, music and video.",
  "data-labeling": "Entry-level annotation and rating roles: labeling images and text, rating search results and checking AI output.",
  generalist: "General AI training roles for strong English writers and careful thinkers. A good way to get started.",
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const c = CATEGORIES.find((x) => x.slug === slug);
  if (!c) return {};
  return {
    title: `${c.name} AI Training Jobs (Remote, Paid)`,
    description: `${INTROS[slug]?.slice(0, 120) ?? ""} Browse open ${c.name.toLowerCase()} roles, updated daily.`,
    alternates: { canonical: `/categories/${slug}`, languages: countryAlternates(`/${slug}`, `/categories/${slug}`) },
  };
}

export default async function CategoryPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { slug } = await params;
  const sp = await searchParams;
  const cat = CATEGORIES.find((x) => x.slug === slug);
  if (!cat) notFound();
  const page = Number(sp.page ?? 1);
  const result = await searchJobs({ category: slug, page });
  const Icon = CATEGORY_ICONS[cat.icon];
  return (
    <div className="pb-10">
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-10">
          <Breadcrumbs items={[{ name: "Jobs", href: "/jobs" }, { name: cat.name }]} />
          <div className="flex items-start gap-5">
            <span className="hidden size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white sm:flex">
              <Icon className="size-7" />
            </span>
            <div>
              <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">{cat.name} AI training jobs</h1>
              <p className="mt-3 max-w-3xl text-slate-600">{INTROS[slug]}</p>
              <p className="mt-2 text-sm font-semibold text-brand-600">{result.total} open roles</p>
            </div>
          </div>
        </Container>
      </section>
      <Container className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          {result.jobs.length ? (
            <div className="grid gap-3">
              {result.jobs.map((j) => (
                <JobCard key={j.id} job={j} from={`/categories/${slug}`} />
              ))}
            </div>
          ) : (
            <EmptyState title="No open roles in this category right now">Subscribe and we’ll email you when new ones open.</EmptyState>
          )}
          <Pagination page={result.page} pages={result.pages} base={`/categories/${slug}`} params={{}} />
        </div>
        <aside>
          <Card className="p-5 lg:sticky lg:top-24">
            <p className="font-display font-semibold text-ink-900">{cat.name} job alerts</p>
            <p className="mb-3 mt-1 text-sm text-slate-600">Get new roles in this field every week.</p>
            <SubscribeForm source={`category-${slug}`} defaultCategories={[slug]} />
          </Card>
        </aside>
      </Container>
    </div>
  );
}
