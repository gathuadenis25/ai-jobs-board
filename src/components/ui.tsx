import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";

export function Container({ className, ...p }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...p} />;
}

const btn = {
  base: "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap",
  size: { sm: "h-9 px-3.5 text-sm", md: "h-11 px-5 text-sm", lg: "h-12 px-6 text-base" },
  variant: {
    primary: "bg-brand-600 text-white shadow-sm hover:bg-brand-700 hover:shadow-lift",
    accent: "bg-mint-500 text-white shadow-sm hover:bg-mint-600 hover:shadow-lift",
    dark: "bg-ink-900 text-white hover:bg-ink-800",
    outline: "border border-slate-200 bg-white text-ink-900 hover:border-brand-300 hover:bg-brand-50",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-ink-900",
    glass: "border border-white/15 bg-white/10 text-white backdrop-blur hover:bg-white/20",
    danger: "bg-rose-600 text-white hover:bg-rose-700",
  },
};
type BtnProps = { variant?: keyof typeof btn.variant; size?: keyof typeof btn.size };

export function buttonClass({ variant = "primary", size = "md" }: BtnProps = {}, className?: string) {
  return cn(btn.base, btn.size[size], btn.variant[variant], className);
}

export function Button({ variant, size, className, ...p }: ComponentProps<"button"> & BtnProps) {
  return <button className={buttonClass({ variant, size }, className)} {...p} />;
}

export function ButtonLink({ variant, size, className, ...p }: ComponentProps<typeof Link> & BtnProps) {
  return <Link className={buttonClass({ variant, size }, className)} {...p} />;
}

const badgeTones = {
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
  brand: "bg-brand-50 text-brand-700 ring-brand-100",
  mint: "bg-mint-50 text-mint-700 ring-mint-100",
  amber: "bg-amber-50 text-amber-800 ring-amber-100",
  rose: "bg-rose-50 text-rose-700 ring-rose-100",
  dark: "bg-white/10 text-white ring-white/15",
};
export function Badge({
  tone = "slate",
  className,
  children,
}: {
  tone?: keyof typeof badgeTones;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", badgeTones[tone], className)}>
      {children}
    </span>
  );
}

export function Card({ className, ...p }: ComponentProps<"div">) {
  return <div className={cn("rounded-2xl border border-slate-200/80 bg-white shadow-card", className)} {...p} />;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-600">{eyebrow}</p>}
        <h2 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
      <p className="font-display text-lg font-semibold text-ink-900">{title}</p>
      {children && <div className="mt-2 text-sm text-slate-600">{children}</div>}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-500">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-slate-300">/</span>}
            {it.href ? (
              <Link href={it.href} className="hover:text-brand-600">
                {it.name}
              </Link>
            ) : (
              <span className="text-slate-700">{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
