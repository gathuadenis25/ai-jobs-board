import { Container } from "./ui";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="pb-10">
      <section className="border-b border-slate-200 bg-white">
        <Container className="max-w-3xl py-10">
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">{title}</h1>
        </Container>
      </section>
      <Container className="prose-content mt-10 max-w-3xl">{children}</Container>
    </div>
  );
}
