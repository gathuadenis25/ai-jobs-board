import { SlidersHorizontal } from "lucide-react";
import { CATEGORIES, COUNTRIES } from "@/lib/site";

type Opts = { q?: string; category?: string; company?: string; country?: string; minPay?: string; sort?: string };

export function JobFilters({ values, companies, action = "/jobs" }: { values: Opts; companies: { slug: string; name: string }[]; action?: string }) {
  return (
    <form action={action} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <p className="flex items-center gap-2 font-display font-semibold text-ink-900">
        <SlidersHorizontal className="size-4" /> Filters
      </p>
      <Field label="Keyword">
        <input name="q" defaultValue={values.q} placeholder="Title, skill, company" className="input" />
      </Field>
      <Field label="Category">
        <select name="category" defaultValue={values.category ?? ""} className="input">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Platform">
        <select name="company" defaultValue={values.company ?? ""} className="input">
          <option value="">All platforms</option>
          {companies.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Open to applicants in">
        <select name="country" defaultValue={values.country ?? ""} className="input">
          <option value="">Any country</option>
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name.replace(/^the /, "")}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Minimum pay">
        <select name="minPay" defaultValue={values.minPay ?? ""} className="input">
          <option value="">Any pay</option>
          {[15, 25, 40, 60, 80, 100].map((p) => (
            <option key={p} value={p}>
              ${p}+/hr
            </option>
          ))}
        </select>
      </Field>
      <Field label="Sort by">
        <select name="sort" defaultValue={values.sort ?? "newest"} className="input">
          <option value="newest">Newest</option>
          <option value="pay">Highest pay</option>
        </select>
      </Field>
      <div className="flex gap-2">
        <button className="h-10 flex-1 rounded-xl bg-brand-600 text-sm font-semibold text-white hover:bg-brand-700">Apply filters</button>
        <a href={action} className="flex h-10 items-center rounded-xl px-3 text-sm text-slate-500 hover:bg-slate-100">
          Reset
        </a>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
