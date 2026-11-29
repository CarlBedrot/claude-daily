import type { Metadata } from "next";
import { getTips } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";
import { TipsView } from "@/components/TipsView";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Tips",
  description:
    "Actionable Claude Code tips and tricks, each with concrete steps and a source.",
};

export default function TipsPage() {
  // Newest first: the archive file is append-only.
  const tips = getTips().slice().reverse();

  return (
    <main className="mx-auto max-w-3xl px-4">
      <PageHeader
        kicker="Tips and tricks"
        title="Things worth trying"
        lede={`${tips.length} tips collected from Anthropic's posts and the community, each with steps you can follow and a link to where it came from.`}
      />
      <TipsView tips={tips} />
    </main>
  );
}
