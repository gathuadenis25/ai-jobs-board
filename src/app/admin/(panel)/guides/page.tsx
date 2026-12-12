import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { desc } from "drizzle-orm";
import { PageHeader } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui";
import { timeAgo } from "@/lib/utils";

export default async function AdminGuides() {
  const list = await db.query.posts.findMany({ orderBy: [desc(posts.updatedAt)] });
  return (
    <>
      <PageHeader
        title="Guides"
        subtitle="Blog posts and guides. These are your main source of Google traffic."
        actions={
          <Link href="/admin/guides/new" className={buttonClass({ size: "sm" })}>
            <Plus className="size-4" /> New guide
          </Link>
        }
      />
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/admin/guides/${p.id}`} className="font-medium text-ink-900 hover:text-brand-600">
                    {p.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600">{p.category}</td>
                <td className="px-4 py-3">{p.published ? <span className="text-mint-700">Published</span> : <span className="text-slate-500">Draft</span>}</td>
                <td className="px-4 py-3 text-slate-500">{timeAgo(p.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="p-6 text-sm text-slate-500">No guides yet.</p>}
      </div>
    </>
  );
}
