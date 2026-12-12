import type { Metadata } from "next";
import { Bell, CheckCircle2 } from "lucide-react";
import { Card, Container } from "@/components/ui";
import { SubscribeForm } from "@/components/subscribe-form";

export const metadata: Metadata = {
  title: "Free AI Training Job Alerts",
  description: "Get new, high-paying AI training jobs in your inbox every week. Pick your fields. Free, unsubscribe anytime.",
  alternates: { canonical: "/alerts" },
};

export default function AlertsPage() {
  return (
    <section className="hero-bg relative min-h-[70vh] overflow-hidden py-16 text-white">
      <div className="grid-overlay pointer-events-none absolute inset-0" />
      <Container className="relative max-w-3xl text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-white/10">
          <Bell className="size-7 text-mint-400" />
        </span>
        <h1 className="mt-6 font-display text-4xl font-extrabold sm:text-5xl">Never miss a high-paying role</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">Pick your fields and we’ll email you the best new roles every week, before projects fill up.</p>
        <Card className="mt-10 p-6 text-left text-ink-900 sm:p-8">
          <p className="mb-3 font-semibold">Which fields interest you?</p>
          <SubscribeForm withCategories source="alerts-page" />
        </Card>
        <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-slate-300">
          {["Free forever", "One email a week", "Unsubscribe in one click"].map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-mint-400" /> {t}
            </span>
          ))}
        </div>
      </Container>
    </section>
  );
}
