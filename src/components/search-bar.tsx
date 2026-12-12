import { Search } from "lucide-react";
import { CATEGORIES } from "@/lib/site";

export function SearchBar({ defaultQ = "", defaultCategory = "" }: { defaultQ?: string; defaultCategory?: string }) {
  return (
    <form action="/jobs" className="flex w-full flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-black/20 ring-1 ring-black/5 sm:flex-row">
      <label className="flex flex-1 items-center gap-3 px-3">
        <Search className="size-5 shrink-0 text-slate-400" />
        <input
          name="q"
          defaultValue={defaultQ}
          placeholder="Try “Python”, “nurse”, “Spanish”, “math PhD”…"
          className="h-12 w-full bg-transparent text-[15px] text-ink-900 outline-none placeholder:text-slate-400"
          aria-label="Search jobs"
        />
      </label>
      <select
        name="category"
        defaultValue={defaultCategory}
        aria-label="Category"
        className="h-12 rounded-xl border-0 bg-slate-50 px-3 text-sm text-slate-700 outline-none sm:w-52"
      >
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>
      <button className="h-12 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-700">Search jobs</button>
    </form>
  );
}
