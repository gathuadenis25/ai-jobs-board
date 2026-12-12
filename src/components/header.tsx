"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, Menu, Sparkles, X } from "lucide-react";
import { Logo } from "./logo";
import { buttonClass } from "./ui";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/jobs", label: "Jobs" },
  { href: "/companies", label: "Companies" },
  { href: "/guides", label: "Guides" },
  { href: "/tools/job-match", label: "Job match" },
  { href: "/tools/pay-calculator", label: "Pay calculator" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dark = pathname === "/";

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const solid = !dark || scrolled || open;
  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-colors duration-200",
        solid ? "border-b border-slate-200/70 bg-white/85 backdrop-blur-xl" : "border-b border-white/5 bg-ink-900",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Logo dark={!solid} />
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => {
            const active = pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition",
                  solid
                    ? active
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-ink-900"
                    : "text-white/80 hover:bg-white/10 hover:text-white",
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/assistant" className={buttonClass({ variant: solid ? "outline" : "glass", size: "sm" })}>
            <Sparkles className="size-4 text-brand-500" /> AI assistant
          </Link>
          <Link href="/alerts" className={buttonClass({ variant: "primary", size: "sm" })}>
            <Bell className="size-4" /> Job alerts
          </Link>
        </div>
        <button
          className={cn("rounded-lg p-2 lg:hidden", solid ? "text-ink-900" : "text-white")}
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-6 pt-2 lg:hidden">
          {[...NAV, { href: "/assistant", label: "AI assistant" }, { href: "/alerts", label: "Job alerts" }].map((n) => (
            <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-3 font-medium text-slate-700 hover:bg-slate-50">
              {n.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
