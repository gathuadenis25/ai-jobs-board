import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <p>This policy explains what {SITE.name} collects and why. Last updated: {new Date().getFullYear()}.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Usage data:</strong> pages viewed, links clicked, approximate country, device type and the site that referred you. We use a random visitor ID stored in a cookie, not your name.</li>
        <li><strong>Email alerts:</strong> your email address and the job categories you choose, if you subscribe.</li>
        <li><strong>AI assistant:</strong> the messages and any CV you send are processed to answer you. We keep a short log of questions to improve the service and limit abuse, and we don’t store uploaded CVs.</li>
      </ul>
      <h2>How we use it</h2>
      <p>To run and improve the site, send the alerts you asked for, measure which pages are useful, and prevent abuse. We don’t sell personal data.</p>
      <h2>Third parties</h2>
      <p>
        We use hosting, database, email delivery and AI providers to run the site. If advertising or analytics tools are enabled, they may set
        their own cookies. When you click an Apply link, you go to the platform’s website, and its own privacy policy applies.
      </p>
      <h2>Your choices</h2>
      <p>You can unsubscribe from emails with one click in any email, and ask us to delete your data at any time.</p>
    </LegalPage>
  );
}
