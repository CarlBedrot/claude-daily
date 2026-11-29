import type { Metadata } from "next";
import { Suspense } from "react";
import { getGuide } from "@/lib/reference";
import { PageHeader } from "@/components/PageHeader";
import { GuideView } from "@/components/GuideView";

export const metadata: Metadata = {
  title: "Guide",
  description:
    "Claude Code in one page: CLAUDE.md, skills, subagents, hooks, MCP, plugins, commands, shortcuts, and CLI flags.",
};

export default function GuidePage() {
  const guide = getGuide();

  return (
    <main className="mx-auto max-w-6xl px-4">
      <PageHeader
        kicker="Guide"
        title="How Claude Code fits together"
        lede="What each piece is, when to reach for it, and where it lives on disk. Then the commands, shortcuts, and flags you will actually type."
        verifiedAt={guide.verified_at}
        sourceUrl="https://code.claude.com/docs/en/overview"
        sourceLabel="Claude Code docs"
      />
      <Suspense>
        <GuideView guide={guide} />
      </Suspense>
    </main>
  );
}
