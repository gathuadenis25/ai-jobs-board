import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Use", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use">
      <p>By using {SITE.name} you agree to these terms.</p>
      <ul>
        <li>Job listings are collected from public sources and provided “as is”. Roles, pay and eligibility can change. Always check the details on the platform before applying.</li>
        <li>We are not the employer and are not responsible for hiring decisions, payments or the conduct of any platform.</li>
        <li>The AI assistant gives general guidance, not professional advice, and can make mistakes.</li>
        <li>Don’t misuse the site, including scraping it at high volume or attempting to break it.</li>
      </ul>
    </LegalPage>
  );
}
