import Link from "next/link";
import { cn } from "@/lib/utils";

export function Pagination({ page, pages, base, params }: { page: number; pages: number; base: string; params: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `${base}?${s}` : base;
  };
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 2);
  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      {page > 1 && (
        <Link href={href(page - 1)} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-white">
          ← Prev
        </Link>
      )}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && nums[i - 1] !== n - 1 && <span className="px-1 text-slate-400">…</span>}
          <Link
            href={href(n)}
            className={cn("min-w-9 rounded-lg px-3 py-2 text-center text-sm font-medium", n === page ? "bg-ink-900 text-white" : "text-slate-600 hover:bg-white")}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < pages && (
        <Link href={href(page + 1)} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-white">
          Next →
        </Link>
      )}
    </nav>
  );
}
