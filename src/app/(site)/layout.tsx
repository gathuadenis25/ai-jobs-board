import Link from "next/link";
import { Suspense } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Tracker } from "@/components/tracker";
import { cachedCompanies, cachedSettings } from "@/lib/cached";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, companies] = await Promise.all([cachedSettings(), cachedCompanies()]);
  return (
    <>
      {settings.announcement && (
        <div className="bg-gradient-to-r from-brand-600 via-violet-600 to-mint-600 px-4 py-2 text-center text-sm font-medium text-white">
          {settings.announcementUrl ? (
            <Link href={settings.announcementUrl} className="underline-offset-4 hover:underline">
              {settings.announcement} →
            </Link>
          ) : (
            settings.announcement
          )}
        </div>
      )}
      <Header />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} companies={companies.map((c) => ({ slug: c.slug, name: c.name }))} />
      <Suspense>
        <Tracker />
      </Suspense>
    </>
  );
}
