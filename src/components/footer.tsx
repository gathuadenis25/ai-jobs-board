import Link from "next/link";
import { Logo } from "./logo";
import { CATEGORIES, COUNTRIES, SITE } from "@/lib/site";
import type { SiteSettings } from "@/lib/settings";

export function Footer({ settings, companies }: { settings: SiteSettings; companies: { slug: string; name: string }[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 bg-ink-950 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Logo dark />
            <p className="mt-4 max-w-sm text-sm leading-relaxed">{SITE.description}</p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              {settings.whatsappUrl && (
                <a href={settings.whatsappUrl} className="rounded-lg bg-white/5 px-3 py-1.5 text-slate-200 hover:bg-white/10" target="_blank" rel="noopener">
                  WhatsApp channel
                </a>
              )}
              {settings.telegramUrl && (
                <a href={settings.telegramUrl} className="rounded-lg bg-white/5 px-3 py-1.5 text-slate-200 hover:bg-white/10" target="_blank" rel="noopener">
                  Telegram channel
                </a>
              )}
            </div>
          </div>
          <FooterCol title="Job categories" links={CATEGORIES.slice(0, 8).map((c) => ({ href: `/categories/${c.slug}`, label: c.name }))} />
          <FooterCol title="Jobs by country" links={COUNTRIES.filter((c) => ["US", "GB", "KE", "NG", "IN", "PH", "CA", "AU", "ZA", "DE"].includes(c.code)).map((c) => ({ href: `/remote-ai-jobs/${c.slug}`, label: c.name.replace(/^the /, "") }))} />
          <FooterCol title="Platforms" links={companies.slice(0, 8).map((c) => ({ href: `/companies/${c.slug}`, label: c.name }))} />
          <FooterCol
            title="Resources"
            links={[
              { href: "/guides", label: "Guides" },
              { href: "/tools/job-match", label: "Job match quiz" },
              { href: "/tools/pay-calculator", label: "Pay calculator" },
              { href: "/assistant", label: "AI application assistant" },
              { href: "/alerts", label: "Job alerts" },
              { href: "/about", label: "About" },
              { href: "/disclosure", label: "Affiliate disclosure" },
              { href: "/privacy", label: "Privacy" },
              { href: "/terms", label: "Terms" },
            ]}
          />
        </div>
        <div className="mt-12 border-t border-white/10 pt-6 text-xs leading-relaxed text-slate-500">
          <p>{settings.disclosureShort}</p>
          <p className="mt-1">{settings.footerNote}</p>
          <p className="mt-3">© {year} {SITE.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-slate-200">{title}</h3>
      <ul className="space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
