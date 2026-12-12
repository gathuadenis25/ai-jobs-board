import { notFound } from "next/navigation";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Field, PageHeader, Panel, SavedNotice, Toggle } from "@/components/admin/ui";
import { deletePost, savePost } from "../../../actions";

type Params = Promise<{ id: string }>;
type SP = Promise<{ saved?: string }>;

export default async function EditGuide({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const isNew = id === "new";
  const p = isNew ? null : await db.query.posts.findFirst({ where: eq(posts.id, Number(id)) });
  if (!isNew && !p) notFound();
  return (
    <>
      <PageHeader
        title={isNew ? "New guide" : "Edit guide"}
        subtitle={p?.published && <a href={`/guides/${p.slug}`} target="_blank" className="text-brand-600 hover:underline">View live →</a>}
      />
      <SavedNotice show={saved === "1"} />
      <form action={savePost} className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <input type="hidden" name="id" value={p?.id ?? ""} />
        <Panel>
          <div className="space-y-4">
            <Field label="Title">
              <input name="title" required defaultValue={p?.title} className="input text-lg font-semibold" />
            </Field>
            <Field label="Excerpt" hint="One or two sentences shown on cards and under the title.">
              <textarea name="excerpt" rows={2} defaultValue={p?.excerpt ?? ""} className="input" />
            </Field>
            <Field label="Body (markdown)" hint="## Heading, **bold**, - bullet, [link](https://…), | tables |">
              <textarea name="body" rows={28} defaultValue={p?.body ?? ""} className="input font-mono text-[13px] leading-relaxed" />
            </Field>
          </div>
        </Panel>
        <div className="space-y-6">
          <Panel title="Publish">
            <div className="space-y-4">
              <Toggle name="published" defaultChecked={p?.published} label="Published" />
              <button className="h-11 w-full rounded-xl bg-brand-600 font-semibold text-white hover:bg-brand-700">Save</button>
            </div>
          </Panel>
          <Panel title="Details">
            <div className="space-y-4">
              <Field label="URL slug">
                <input name="slug" defaultValue={p?.slug} className="input" />
              </Field>
              <Field label="Category">
                <input name="category" defaultValue={p?.category ?? "Guides"} className="input" list="cats" />
                <datalist id="cats">
                  <option value="Guides" />
                  <option value="Platform reviews" />
                  <option value="Screening tips" />
                  <option value="Payouts" />
                  <option value="Comparisons" />
                  <option value="Pay data" />
                </datalist>
              </Field>
              <Field label="Cover image URL">
                <input name="coverUrl" defaultValue={p?.coverUrl ?? ""} className="input" />
              </Field>
            </div>
          </Panel>
          <Panel title="SEO">
            <div className="space-y-4">
              <Field label="SEO title" hint="Up to ~60 characters.">
                <input name="seoTitle" defaultValue={p?.seoTitle ?? ""} className="input" />
              </Field>
              <Field label="Meta description" hint="Up to ~155 characters.">
                <textarea name="seoDescription" rows={3} defaultValue={p?.seoDescription ?? ""} className="input" />
              </Field>
            </div>
          </Panel>
        </div>
      </form>
      {!isNew && (
        <form action={deletePost} className="mt-8">
          <input type="hidden" name="id" value={p!.id} />
          <button className="text-sm font-semibold text-rose-600 hover:underline">Delete guide</button>
        </form>
      )}
    </>
  );
}
