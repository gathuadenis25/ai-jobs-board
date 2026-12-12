import Link from "next/link";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label={`${SITE.name} home`}>
      <span className="relative flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 via-violet-500 to-mint-400 shadow-lg shadow-brand-500/25">
        <svg viewBox="0 0 24 24" className="size-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 12l4 4L19 6" />
          <path d="M5 6h6M5 18h14" opacity=".55" />
        </svg>
      </span>
      <span className={cn("font-display text-xl font-extrabold", dark ? "text-white" : "text-ink-900")}>
        {SITE.name}
        <span className="text-mint-500">.</span>
      </span>
    </Link>
  );
}
