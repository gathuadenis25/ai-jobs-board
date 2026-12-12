import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { desc, sql } from "drizzle-orm";
import { PageHeader, Panel, Stat } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui";
import { categoryName } from "@/lib/site";
import { emailEnabled } from "@/lib/email";
import { timeAgo } from "@/lib/utils";
import { deleteSubscriber } from "../../actions";

export default async function SubscribersPage() {
  const [list, [c]] = await Promise.all([
    db.query.subscribers.findMany({ orderBy: [desc(subscribers.createdAt)], limit: 300 }),
    db
      .select({
        active: sql<number>`count(*) FILTER (WHERE ${subscribers.confirmed} AND ${subscribers.unsubscribedAt} IS NULL)::int`,
        pending: sql<number>`count(*) FILTER (WHERE NOT ${subscribers.confirmed})::int`,
        unsub: sql<number>`count(*) FILTER (WHERE ${subscribers.unsubscribedAt} IS NOT NULL)::int`,
      })
      .from(subscribers),
  ]);
  return (
    <>
      <PageHeader
        title="Subscribers"
        subtitle={emailEnabled() ? "Weekly digest sends every Monday." : "Email sending is off. Add RESEND_API_KEY to send confirmations and the weekly digest."}
        actions={
          <a href="/admin/export/subscribers" className={buttonClass({ variant: "outline", size: "sm" })}>
            Export CSV
          </a>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Active" value={String(c.active)} />
        <Stat label="Waiting to confirm" value={String(c.pending)} />
        <Stat label="Unsubscribed" value={String(c.unsub)} />
      </div>
      <Panel>
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="pb-2">Email</th>
              <th className="pb-2">Fields</th>
              <th className="pb-2">Source</th>
              <th className="pb-2">Country</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Joined</th>
              <th className="pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((s) => (
              <tr key={s.id}>
                <td className="py-2 font-medium">{s.email}</td>
                <td className="py-2 text-xs text-slate-500">{s.categories.map(categoryName).join(", ") || "All"}</td>
                <td className="py-2 text-xs text-slate-500">{s.source}</td>
                <td className="py-2 text-xs">{s.country ?? "—"}</td>
                <td className="py-2 text-xs">{s.unsubscribedAt ? "Unsubscribed" : s.confirmed ? <span className="text-mint-700">Active</span> : "Pending"}</td>
                <td className="py-2 text-xs text-slate-500">{timeAgo(s.createdAt)}</td>
                <td className="py-2 text-right">
                  <form action={deleteSubscriber}>
                    <input type="hidden" name="id" value={s.id} />
                    <button className="text-xs text-rose-600 hover:underline">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="text-sm text-slate-500">No subscribers yet.</p>}
      </Panel>
    </>
  );
}
