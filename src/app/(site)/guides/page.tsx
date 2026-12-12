import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Container, EmptyState } from "@/components/ui";
import { getPublishedPosts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Guides: How to Get Hired for AI Training Jobs",
  description: "Step-by-step guides to passing screening tests, choosing platforms, and getting paid for AI training work.",
  alternates: { canonical: "/guides" },
};

export default async function GuidesPage() {
  const posts = await getPublishedPosts(100);
  const [first, ...rest] = posts;
  return (
    <div className="pb-10">
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-10">
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">Guides</h1>
          <p className="mt-2 max-w-2xl text-slate-600">Practical, honest advice on getting hired and paid for AI training work.</p>
        </Container>
      </section>
      <Container className="mt-8">
        {!first ? (
          <EmptyState title="Guides are coming soon" />
        ) : (
          <>
            <Link href={`/guides/${first.slug}`} className="group mb-8 grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card transition hover:shadow-lift md:grid-cols-2">
              <div className="hero-bg relative min-h-56">
                <div className="grid-overlay absolute inset-0" />
                {first.coverUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={first.coverUrl} alt="" className="absolute inset-0 size-full object-cover" />
                )}
              </div>
              <div className="p-8">
                <Badge tone="brand">{first.category}</Badge>
                <h2 className="mt-4 font-display text-2xl font-bold text-ink-900 group-hover:text-brand-700">{first.title}</h2>
                {first.excerpt && <p className="mt-3 text-slate-600">{first.excerpt}</p>}
                <span className="mt-6 inline-block font-semibold text-brand-600">Read guide →</span>
              </div>
            </Link>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <Link key={p.id} href={`/guides/${p.slug}`} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
                  <Badge tone="brand" className="w-fit">{p.category}</Badge>
                  <h2 className="mt-4 font-display text-lg font-bold text-ink-900 group-hover:text-brand-700">{p.title}</h2>
                  {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-slate-600">{p.excerpt}</p>}
                  <span className="mt-auto pt-4 text-sm font-semibold text-brand-600">Read guide →</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </Container>
    </div>
  );
}
