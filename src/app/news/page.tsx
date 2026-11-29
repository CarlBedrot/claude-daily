import type { Metadata } from "next";
import Link from "next/link";
import { getBriefing, getAvailableDates } from "@/lib/data";
import { BriefingView } from "@/components/BriefingView";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "News",
  description: "The daily briefing on Claude Code, Claude, and the community.",
};

type PageProps = {
  searchParams: Promise<{ date?: string }>;
};

export default async function NewsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const briefing = getBriefing(params.date);
  const availableDates = getAvailableDates();

  if (!briefing) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="text-gray-secondary">
          {params.date
            ? "There is no briefing for that date."
            : "No briefing available yet."}
        </p>
        <Link href="/news" className="mt-3 inline-block text-claude-orange">
          Latest briefing →
        </Link>
      </main>
    );
  }

  return <BriefingView briefing={briefing} availableDates={availableDates} />;
}
