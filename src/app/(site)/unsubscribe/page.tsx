import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { confirmByToken } from "@/lib/subscribers";

export const metadata: Metadata = { title: "Email preferences", robots: { index: false } };

type SP = Promise<{ t?: string; action?: string; done?: string }>;

export default async function UnsubscribePage({ searchParams }: { searchParams: SP }) {
  const { t, action, done } = await searchParams;
  let content: React.ReactNode = <p className="mt-4 text-slate-600">This link is invalid or has expired.</p>;
  if (done !== undefined) {
    content = (
      <p className="mt-4 text-slate-600">{done === "1" ? "You’ve been unsubscribed. You won’t get any more job alerts." : "This link is invalid or has expired."}</p>
    );
  } else if (t && action === "confirm") {
    const ok = await confirmByToken(t);
    content = <p className="mt-4 text-slate-600">{ok ? "Thanks! Your email is confirmed and your weekly job alerts are on." : "This link is invalid or has expired."}</p>;
  } else if (t) {
    content = (
      <form method="post" action={`/api/unsubscribe?t=${encodeURIComponent(t)}`} className="mt-6">
        <p className="mb-4 text-slate-600">Stop getting weekly job alerts?</p>
        <button className="h-11 rounded-xl bg-ink-900 px-6 font-semibold text-white hover:bg-ink-800">Unsubscribe</button>
      </form>
    );
  }
  return (
    <Container className="max-w-xl py-24 text-center">
      <h1 className="font-display text-3xl font-bold text-ink-900">Email preferences</h1>
      {content}
    </Container>
  );
}
