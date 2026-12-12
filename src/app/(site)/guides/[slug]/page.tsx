import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs, Card, Container } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { SubscribeForm } from "@/components/subscribe-form";
import { getPostBySlug } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";
import { SITE } from "@/lib/site";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Guide not found" };
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || undefined,
    alternates: { canonical: `/guides/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.excerpt ?? undefined, images: post.coverUrl ? [post.coverUrl] : undefined },
  };
}

export default async function GuidePage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const html = renderMarkdown(post.body);
  return (
    <div className="pb-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          author: { "@type": "Organization", name: SITE.name },
          publisher: { "@type": "Organization", name: SITE.name },
          mainEntityOfPage: `${SITE.url}/guides/${post.slug}`,
        }}
      />
      <article>
        <header className="border-b border-slate-200 bg-white">
          <Container className="max-w-3xl py-10">
            <Breadcrumbs items={[{ name: "Guides", href: "/guides" }, { name: post.category }]} />
            <h1 className="font-display text-3xl font-extrabold leading-tight text-ink-900 sm:text-5xl">{post.title}</h1>
            {post.excerpt && <p className="mt-4 text-lg text-slate-600">{post.excerpt}</p>}
            <p className="mt-4 text-sm text-slate-500">
              Updated {new Date(post.updatedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </p>
          </Container>
        </header>
        <Container className="mt-10 max-w-3xl">
          {post.coverUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.coverUrl} alt="" className="mb-10 w-full rounded-2xl" />
          )}
          <div className="prose-content text-[17px]" dangerouslySetInnerHTML={{ __html: html }} />
          <Card className="mt-12 p-6 sm:p-8">
            <p className="font-display text-lg font-bold text-ink-900">Get new roles every week</p>
            <p className="mb-4 mt-1 text-slate-600">Join our free job alerts.</p>
            <SubscribeForm source={`guide-${post.slug}`} />
          </Card>
        </Container>
      </article>
    </div>
  );
}
