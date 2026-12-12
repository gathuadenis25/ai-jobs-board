"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Briefcase, Building2, FileText, Link2, Mail, RefreshCw, Settings, Wallet, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Analytics", icon: BarChart3 },
  { href: "/admin/links", label: "Referral links", icon: Link2 },
  { href: "/admin/companies", label: "Companies", icon: Building2 },
  { href: "/admin/jobs", label: "Jobs", icon: Briefcase },
  { href: "/admin/sync", label: "Job sync", icon: RefreshCw },
  { href: "/admin/guides", label: "Guides", icon: FileText },
  { href: "/admin/earnings", label: "Earnings", icon: Wallet },
  { href: "/admin/subscribers", label: "Subscribers", icon: Mail },
  { href: "/admin/settings", label: "Site settings", icon: Settings },
];

export function AdminSidebar() {
  const p = usePathname();
  return (
    <nav className="space-y-1">
      {NAV.map((n) => {
        const active = n.href === "/admin" ? p === "/admin" : p.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              active ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white",
            )}
          >
            <n.icon className="size-4" />
            {n.label}
          </Link>
        );
      })}
      <Link href="/" target="_blank" className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-500 hover:text-white">
        <ExternalLink className="size-4" /> View site
      </Link>
    </nav>
  );
}
