"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Loader2, Sparkles } from "lucide-react";
import { CATEGORIES, COUNTRIES } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CompanyLogo } from "./company-logo";
import { SubscribeForm } from "./subscribe-form";

type Match = { id: number; slug: string; title: string; company: string; logoUrl: string | null; pay: string | null; match: number };

const LEVELS = [
  { v: "student", l: "Student" },
  { v: "bachelor", l: "Bachelor’s degree" },
  { v: "master", l: "Master’s degree" },
  { v: "phd", l: "PhD / doctorate" },
  { v: "professional", l: "Licensed professional (MD, JD, CPA…)" },
];
const LANGS = ["English", "Spanish", "French", "Portuguese", "German", "Arabic", "Hindi", "Swahili", "Chinese", "Japanese", "Korean", "Italian"];

export function JobMatchQuiz() {
  const [step, setStep] = useState(0);
  const [cats, setCats] = useState<string[]>([]);
  const [level, setLevel] = useState("bachelor");
  const [langs, setLangs] = useState<string[]>(["English"]);
  const [country, setCountry] = useState("");
  const [minPay, setMinPay] = useState(20);
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<Match[] | null>(null);

  async function run() {
    setLoading(true);
    const res = await fetch("/api/match", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ categories: cats, level, languages: langs, country: country || undefined, minPay }),
    });
    const data = await res.json();
    setMatches(data.matches ?? []);
    setLoading(false);
    setStep(4);
  }

  const toggle = (arr: string[], v: string, set: (x: string[]) => void) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const steps = ["Your fields", "Education", "Languages & country", "Pay"];

  if (step === 4 && matches)
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-ink-900">{matches.length ? `Your top ${matches.length} matches` : "No close matches right now"}</h2>
          <button onClick={() => setStep(0)} className="text-sm font-semibold text-brand-600 hover:underline">
            Start over
          </button>
        </div>
        <div className="grid gap-3">
          {matches.map((m) => (
            <div key={m.id} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
              <CompanyLogo name={m.company} logoUrl={m.logoUrl} size={40} />
              <div className="min-w-0 flex-1">
                <Link href={`/jobs/${m.slug}`} className="block truncate font-semibold text-ink-900 hover:text-brand-700">
                  {m.title}
                </Link>
                <p className="text-sm text-slate-500">
                  {m.company}
                  {m.pay && <span className="ml-2 font-semibold text-mint-600">{m.pay}</span>}
                </p>
              </div>
              <span className="hidden rounded-full bg-brand-50 px-3 py-1 text-sm font-bold text-brand-700 sm:block">{m.match}% match</span>
              <a href={`/go/${m.id}?from=/tools/job-match`} target="_blank" rel="sponsored noopener" className="inline-flex items-center gap-1 rounded-lg bg-ink-900 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-600">
                Apply <ArrowUpRight className="size-4" />
              </a>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-2xl bg-ink-900 p-6 text-white">
          <p className="font-display text-lg font-bold">Get new matches every week</p>
          <p className="mb-4 mt-1 text-sm text-slate-300">We’ll email you roles in the fields you picked.</p>
          <SubscribeForm dark defaultCategories={cats} source="job-match" />
        </div>
      </div>
    );

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-10">
      <div className="mb-8 flex gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex-1">
            <div className={cn("h-1.5 rounded-full", i <= step ? "bg-brand-600" : "bg-slate-200")} />
            <p className={cn("mt-2 hidden text-xs font-medium sm:block", i === step ? "text-brand-700" : "text-slate-400")}>{s}</p>
          </div>
        ))}
      </div>

      {step === 0 && (
        <Q title="Which fields do you have real experience in?" hint="Pick all that apply.">
          <div className="grid gap-2 sm:grid-cols-2">
            {CATEGORIES.map((c) => (
              <Chip key={c.slug} on={cats.includes(c.slug)} onClick={() => toggle(cats, c.slug, setCats)}>
                {c.name}
              </Chip>
            ))}
          </div>
        </Q>
      )}
      {step === 1 && (
        <Q title="What’s your highest qualification?">
          <div className="grid gap-2">
            {LEVELS.map((l) => (
              <Chip key={l.v} on={level === l.v} onClick={() => setLevel(l.v)}>
                {l.l}
              </Chip>
            ))}
          </div>
        </Q>
      )}
      {step === 2 && (
        <Q title="Which languages do you speak fluently?">
          <div className="flex flex-wrap gap-2">
            {LANGS.map((l) => (
              <Chip key={l} small on={langs.includes(l)} onClick={() => toggle(langs, l, setLangs)}>
                {l}
              </Chip>
            ))}
          </div>
          <label className="mt-6 block">
            <span className="label">Where do you live?</span>
            <select value={country} onChange={(e) => setCountry(e.target.value)} className="input max-w-sm">
              <option value="">Somewhere else</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name.replace(/^the /, "")}
                </option>
              ))}
            </select>
          </label>
        </Q>
      )}
      {step === 3 && (
        <Q title="What’s the lowest hourly rate you’d accept?">
          <p className="font-display text-4xl font-extrabold text-mint-600">${minPay}/hr</p>
          <input type="range" min={10} max={150} step={5} value={minPay} onChange={(e) => setMinPay(Number(e.target.value))} className="mt-4 w-full accent-brand-600" />
          <p className="hint">Higher rates usually need specialist experience.</p>
        </Q>
      )}

      <div className="mt-10 flex items-center justify-between">
        <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 disabled:opacity-0">
          <ArrowLeft className="size-4" /> Back
        </button>
        {step < 3 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={step === 0 && cats.length === 0}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-40"
          >
            Next <ArrowRight className="size-4" />
          </button>
        ) : (
          <button onClick={run} disabled={loading} className="inline-flex h-11 items-center gap-2 rounded-xl bg-mint-500 px-6 text-sm font-semibold text-white hover:bg-mint-600">
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} Show my matches
          </button>
        )}
      </div>
    </div>
  );
}

function Q({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="animate-fade-up">
      <h2 className="font-display text-2xl font-bold text-ink-900">{title}</h2>
      {hint && <p className="mt-1 text-slate-500">{hint}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

function Chip({ on, onClick, children, small }: { on: boolean; onClick: () => void; children: React.ReactNode; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-xl border text-left font-medium transition",
        small ? "px-3.5 py-2 text-sm" : "px-4 py-3",
        on ? "border-brand-500 bg-brand-50 text-brand-800 ring-2 ring-brand-500/20" : "border-slate-200 text-slate-700 hover:border-brand-300",
      )}
    >
      {children}
    </button>
  );
}
