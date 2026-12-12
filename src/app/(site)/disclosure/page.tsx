import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Affiliate Disclosure", alternates: { canonical: "/disclosure" } };

export default function DisclosurePage() {
  return (
    <LegalPage title="Affiliate disclosure">
      <p>
        {SITE.name} is free to use. To keep it that way, some of the “Apply” and “Join” links on this site are referral links. If you sign up
        through one and the platform accepts you and you complete paid work, the platform may pay us a referral bonus.
      </p>
      <ul>
        <li>It never costs you anything and never lowers your pay.</li>
        <li>It doesn’t affect whether you’re accepted. Every platform screens applicants the same way.</li>
        <li>It doesn’t change our reviews. We list roles from platforms whether or not they have a referral program.</li>
      </ul>
      <p>
        {SITE.name} is not affiliated with, endorsed by, or acting on behalf of any company listed. Company names and logos belong to their
        owners. Pay figures are taken from each platform’s own listings and can change at any time.
      </p>
    </LegalPage>
  );
}
