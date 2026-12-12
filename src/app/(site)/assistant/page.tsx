import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { AssistantChat } from "@/components/assistant-chat";

export const metadata: Metadata = {
  title: "AI Application Assistant: Find Roles That Fit Your CV",
  description: "Free AI assistant that reads your CV, finds open AI training roles you qualify for, and helps you prepare for screening.",
  alternates: { canonical: "/assistant" },
};

export default function AssistantPage() {
  return (
    <Container className="max-w-4xl py-8">
      <h1 className="sr-only">AI application assistant</h1>
      <AssistantChat enabled={Boolean(process.env.ANTHROPIC_API_KEY)} />
    </Container>
  );
}
