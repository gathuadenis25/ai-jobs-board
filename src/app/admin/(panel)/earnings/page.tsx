import { db } from "@/db";
import { companies, earnings } from "@/db/schema";
import { asc, desc, eq, sql } from "drizzle-orm";
import { Field, PageHeader, Panel, Stat } from "@/components/admin/ui";
import { addEarning, deleteEarning } from "../../actions";

export default async function EarningsPage() {
  const [rows, comps, [tot]] = await Promise.all([
    db.select({ e: earnings, company: companies.name }).from(earnings).leftJoin(companies, eq(earnings.companyId, companies.id)).orderBy(desc(earnings.date)).limit(200),
    db.query.companies.findMany({ orderBy: [asc(companies.name)] }),
    db
      .select({
        all: sql<string>`COALESCE(sum(${earnings.amount}),0)`,
        month: sql<string>`COALESCE(sum(${earnings.amount}) FILTER (WHERE ${earnings.date} >= date_trunc('month', now())),0)`,
        refs: sql<number>`COALESCE(sum(${earnings.referrals}),0)::int`,
      })
      .from(earnings),
  ]);
  const money = (v: string | number) => `$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  return (
    <>
      <PageHeader title="Earnings" subtitle="Log referral payouts from each program. The analytics page uses these to show earnings per click and per company." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="This month" value={money(tot.month)} />
        <Stat label="All time" value={money(tot.all)} />
        <Stat label="Paid referrals" value={String(tot.refs)} />
      </div>
      <Panel title="Add a payout" className="mb-6">
        <form action={addEarning} className="grid items-end gap-3 md:grid-cols-6">
          <Field label="Company" className="md:col-span-2">
            <select name="companyId" className="input">
              {comps.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Amount (USD)">
            <input name="amount" type="number" step="0.01" required className="input" />
          </Field>
          <Field label="Referrals">
            <input name="referrals" type="number" defaultValue={1} min={0} className="input" />
          </Field>
          <Field label="Date">
            <input name="date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="input" />
          </Field>
          <button className="h-10 rounded-xl bg-brand-600 font-semibold text-white hover:bg-brand-700">Add</button>
          <Field label="Note" className="md:col-span-6">
            <input name="note" className="input" placeholder="e.g. Weekly payout, 3 referrals passed 10 hours" />
          </Field>
        </form>
      </Panel>
      <Panel title="History">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="pb-2">Date</th>
              <th className="pb-2">Company</th>
              <th className="pb-2 text-right">Amount</th>
              <th className="pb-2 text-right">Referrals</th>
              <th className="pb-2">Note</th>
              <th className="pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map(({ e, company }) => (
              <tr key={e.id}>
                <td className="py-2">{e.date}</td>
                <td className="py-2">{company ?? "—"}</td>
                <td className="py-2 text-right font-semibold text-mint-700">{money(e.amount)}</td>
                <td className="py-2 text-right">{e.referrals}</td>
                <td className="py-2 text-slate-500">{e.note}</td>
                <td className="py-2 text-right">
                  <form action={deleteEarning}>
                    <input type="hidden" name="id" value={e.id} />
                    <button className="text-xs text-rose-600 hover:underline">Remove</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="text-sm text-slate-500">No payouts logged yet.</p>}
      </Panel>
    </>
  );
}
