import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "About", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <LegalPage title={`About ${SITE.name}`}>
      <p>
        {SITE.name} is an independent job board for paid AI training work. We collect open roles from the platforms that hire experts to
        train AI models and put them in one place, with honest reviews, pay data and guides.
      </p>
      <h2>What we do</h2>
      <ul>
        <li>Check each platform for open roles every hour and remove roles that close.</li>
        <li>Review platforms on pay, screening and payouts, including the downsides.</li>
        <li>Help you prepare with guides and an AI assistant that gives honest, practical advice.</li>
      </ul>
      <h2>What we don’t do</h2>
      <ul>
        <li>We don’t hire, and we aren’t a recruiter for any platform. You apply directly on the platform’s own site.</li>
        <li>We never charge job seekers anything.</li>
        <li>We can’t promise you’ll be accepted. Each platform decides who it hires.</li>
      </ul>
    </LegalPage>
  );
}
