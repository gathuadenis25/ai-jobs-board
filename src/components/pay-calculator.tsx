"use client";

import { useMemo, useState } from "react";

type Platform = { name: string; low: number | null; high: number | null };

export function PayCalculator({ platforms }: { platforms: Platform[] }) {
  const [rate, setRate] = useState(35);
  const [hours, setHours] = useState(15);
  const [weeks, setWeeks] = useState(48);
  const [fee, setFee] = useState(3);
  const r = useMemo(() => {
    const weekly = rate * hours;
    const gross = weekly * weeks;
    const net = gross * (1 - fee / 100);
    return { weekly, monthly: (gross / 12) * (1 - fee / 100), gross, net };
  }, [rate, hours, weeks, fee]);
  const money = (n: number) => `$${Math.round(n).toLocaleString()}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <Slider label="Hourly rate" value={rate} set={setRate} min={10} max={200} step={1} fmt={(v) => `$${v}/hr`} />
        <Slider label="Hours per week" value={hours} set={setHours} min={1} max={60} step={1} fmt={(v) => `${v} hrs`} />
        <Slider label="Weeks worked per year" value={weeks} set={setWeeks} min={4} max={52} step={1} fmt={(v) => `${v} weeks`} />
        <Slider label="Payout and transfer fees" value={fee} set={setFee} min={0} max={10} step={0.5} fmt={(v) => `${v}%`} />
        {platforms.length > 0 && (
          <div>
            <p className="label">Pay on open roles right now</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {platforms.map((p) => (
                <button
                  key={p.name}
                  onClick={() => p.high && setRate(Math.round(((p.low ?? p.high) + p.high) / 2))}
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:border-brand-300 hover:bg-brand-50"
                >
                  {p.name}: ${p.low ?? "?"}–${p.high}/hr
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="hero-bg relative overflow-hidden rounded-3xl p-8 text-white">
        <div className="grid-overlay pointer-events-none absolute inset-0" />
        <div className="relative">
          <p className="text-sm uppercase tracking-wider text-slate-400">Estimated monthly take-home</p>
          <p className="mt-2 font-display text-5xl font-extrabold text-mint-400">{money(r.monthly)}</p>
          <dl className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm">
            <Row k="Per week" v={money(r.weekly)} />
            <Row k="Per year (before fees)" v={money(r.gross)} />
            <Row k="Per year (after fees)" v={money(r.net)} />
          </dl>
          <p className="mt-8 text-xs leading-relaxed text-slate-400">
            Estimates only. Work volume on AI training projects varies week to week, and you’re responsible for your own taxes as a contractor.
          </p>
        </div>
      </div>
    </div>
  );
}

function Slider({ label, value, set, min, max, step, fmt }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step: number; fmt: (n: number) => string }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="label">{label}</span>
        <span className="font-display text-xl font-bold text-ink-900">{fmt(value)}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-2 w-full accent-brand-600" />
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-slate-400">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}
