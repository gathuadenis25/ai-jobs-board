import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { JobMatchQuiz } from "@/components/job-match-quiz";

export const metadata: Metadata = {
  title: "AI Training Job Match Quiz: Find Roles You’ll Get",
  description: "Answer 4 quick questions and see the open AI training roles that best match your skills, languages, country and pay.",
  alternates: { canonical: "/tools/job-match" },
};

export default function JobMatchPage() {
  return (
    <div className="pb-10">
      <section className="border-b border-slate-200 bg-white">
        <Container className="max-w-3xl py-10 text-center">
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">Find the AI training roles you’ll actually get</h1>
          <p className="mt-3 text-slate-600">Four quick questions. We’ll rank today’s open roles by how well they fit you.</p>
        </Container>
      </section>
      <Container className="mt-10 max-w-3xl">
        <JobMatchQuiz />
      </Container>
    </div>
  );
}
