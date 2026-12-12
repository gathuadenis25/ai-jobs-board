import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { PayCalculator } from "@/components/pay-calculator";
import { cachedCompanies } from "@/lib/cached";

export const metadata: Metadata = {
  title: "AI Training Pay Calculator: How Much Can You Earn?",
  description: "Estimate your weekly, monthly and yearly earnings from AI training work, using real pay from open roles.",
  alternates: { canonical: "/tools/pay-calculator" },
};

export default async function PayCalculatorPage() {
  const companies = await cachedCompanies();
  const platforms = companies
    .filter((c) => c.payHigh)
    .slice(0, 10)
    .map((c) => ({ name: c.name, low: c.payLow ? Math.round(Number(c.payLow)) : null, high: Math.round(Number(c.payHigh)) }));
  return (
    <div className="pb-10">
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-10">
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">AI training pay calculator</h1>
          <p className="mt-2 max-w-2xl text-slate-600">See what part-time or full-time AI training work could earn you, after fees.</p>
        </Container>
      </section>
      <Container className="mt-10">
        <PayCalculator platforms={platforms} />
      </Container>
    </div>
  );
}
