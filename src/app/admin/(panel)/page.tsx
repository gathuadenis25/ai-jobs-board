import Link from "next/link";
import { PageHeader, Panel, Stat } from "@/components/admin/ui";
import { TrafficChart } from "@/components/admin/charts";
import { getDashboard } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type SP = Promise<{ days?: string }>;

export default async function AdminDashboard({ searchParams }: { searchParams: SP }) {
  const { days: d } = await searchParams;
  const days = [7, 30, 90].includes(Number(d)) ? Number(d) : 30;
  const a = await getDashboard(days);
  const k = a.kpi;
  const ctr = k.views ? (k.clicks / k.views) * 100 : 0;
  const pct = (cur: number, prev: number) => (prev ? ((cur - prev) / prev) * 100 : null);
  const money = (v: string | number) => `$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  const maxClicks = Math.max(1, ...a.byCompany.map((c) => c.clicks));

  return (
    <>
      <PageHeader
        title="Analytics"
        subtitle="Traffic, apply clicks and referral earnings."
        actions={
          <div className="flex rounded-xl bg-white p-1 shadow-card ring-1 ring-slate-200">
            {[7, 30, 90].map((n) => (
              <Link key={n} href={`/admin?days=${n}`} className={cn("rounded-lg px-3 py-1.5 text-sm font-medium", n === days ? "bg-ink-900 text-white" : "text-slate-600 hover:bg-slate-100")}>
                {n} days
              </Link>
            ))}
          </div>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Page views" value={k.views.toLocaleString()} delta={pct(k.views, k.prevViews)} hint={`${k.visitors.toLocaleString()} unique visitors`} />
        <Stat label="Apply clicks" value={k.clicks.toLocaleString()} delta={pct(k.clicks, k.prevClicks)} hint={`${ctr.toFixed(1)}% click-through rate`} />
        <Stat label="Earnings logged" value={money(k.earned)} hint={`${money(k.earnedAll)} all time · ${k.clicks ? money(Number(k.earned) / k.clicks) : "$0"} per click`} />
        <Stat label="Email subscribers" value={k.totalSubs.toLocaleString()} hint={`+${k.newSubs} this period · ${k.chats} assistant chats · ${k.openJobs} open jobs`} />
      </div>

      <Panel title="Traffic and apply clicks" className="mt-6">
        <TrafficChart data={a.daily} />
      </Panel>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Clicks and earnings by company">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="pb-2">Company</th>
                <th className="pb-2">Clicks</th>
                <th className="pb-2 text-right">Referrals</th>
                <th className="pb-2 text-right">Earned</th>
                <th className="pb-2 text-right">Per click</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {a.byCompany.filter((c) => c.clicks > 0 || Number(c.earned) > 0).map((c) => (
                <tr key={c.id}>
                  <td className="py-2 pr-2">
                    <Link href={`/admin/companies/${c.id}`} className="font-medium text-ink-900 hover:text-brand-600">
                      {c.name}
                    </Link>
                    {!c.referralActive && <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">no referral link</span>}
                  </td>
                  <td className="py-2">
                    <div className="flex items-center gap-2">
                      <div className="h-2 rounded-full bg-brand-500" style={{ width: `${(c.clicks / maxClicks) * 100}px` }} />
                      {c.clicks}
                    </div>
                  </td>
                  <td className="py-2 text-right">{c.referrals}</td>
                  <td className="py-2 text-right font-semibold text-mint-700">{money(c.earned)}</td>
                  <td className="py-2 text-right text-slate-500">{c.clicks ? money(Number(c.earned) / c.clicks) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {a.byCompany.every((c) => c.clicks === 0) && <p className="text-sm text-slate-500">No apply clicks yet in this period.</p>}
        </Panel>
        <Panel title="Most-clicked jobs">
          <List rows={a.topJobs.map((j) => ({ key: `${j.title} · ${j.company}`, n: j.clicks, href: `/jobs/${j.slug}` }))} empty="No clicks yet." />
        </Panel>
        <Panel title="Top pages">
          <List rows={a.topPages.map((p) => ({ key: p.path, n: p.views, sub: `${p.visitors} visitors`, href: p.path }))} empty="No page views yet." />
        </Panel>
        <Panel title="Pages that send the most apply clicks">
          <List rows={a.clickPages.map((p) => ({ key: p.path ?? "(unknown)", n: p.clicks }))} empty="No clicks yet." />
        </Panel>
        <Panel title="Traffic sources">
          <List rows={a.sources.map((s) => ({ key: s.key ?? "direct", n: s.n }))} empty="No data yet." />
        </Panel>
        <div className="grid gap-6 sm:grid-cols-2">
          <Panel title="Countries">
            <List rows={a.countries.map((s) => ({ key: s.key ?? "Unknown", n: s.n }))} empty="No data yet." />
          </Panel>
          <Panel title="Devices">
            <List rows={a.devices.map((s) => ({ key: s.key ?? "unknown", n: s.n }))} empty="No data yet." />
          </Panel>
        </div>
      </div>
    </>
  );
}

function List({ rows, empty }: { rows: { key: string; n: number; sub?: string; href?: string }[]; empty: string }) {
  if (!rows.length) return <p className="text-sm text-slate-500">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.n), 1);
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.key} className="relative">
          <div className="absolute inset-y-0 left-0 rounded-md bg-brand-50" style={{ width: `${(r.n / max) * 100}%` }} />
          <div className="relative flex items-center justify-between gap-3 px-2 py-1 text-sm">
            {r.href ? (
              <a href={r.href} target="_blank" className="truncate text-slate-700 hover:text-brand-600">
                {r.key}
              </a>
            ) : (
              <span className="truncate text-slate-700">{r.key}</span>
            )}
            <span className="shrink-0 font-semibold text-ink-900">
              {r.n.toLocaleString()}
              {r.sub && <span className="ml-2 text-xs font-normal text-slate-400">{r.sub}</span>}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
