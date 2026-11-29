"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DailyBriefing, NEWS_TAB_KEYS } from "@/types/daily";
import { formatLongDate } from "@/lib/format";
import { StoryCard } from "./StoryCard";
import { DigestBanner } from "./DigestBanner";
import { CatchUpBanner } from "./CatchUpBanner";
import { AudioPlayer } from "./AudioPlayer";
import {
  setLastVisitDate,
  markStoryRead,
  getUnreadCount,
  getMissedDates,
  dismissCatchUp,
  isCatchUpDismissed,
} from "@/lib/reading-state";

type NewsTabKey = (typeof NEWS_TAB_KEYS)[number];

// Claude Code first: it is the subject of the site.
const TABS: { key: NewsTabKey; label: string }[] = [
  { key: "claude_code", label: "Claude Code" },
  { key: "claude_ai", label: "Claude" },
  { key: "community", label: "Community" },
];

type BriefingViewProps = {
  briefing: DailyBriefing;
  availableDates: string[];
};

function Chevron({ left }: { left?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path
        d={left ? "M11 4L6 9L11 14" : "M7 4L12 9L7 14"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BriefingView({ briefing, availableDates }: BriefingViewProps) {
  const firstWithStories =
    TABS.find((t) => (briefing.tabs[t.key]?.stories.length ?? 0) > 0)?.key ??
    "claude_code";
  const [activeTab, setActiveTab] = useState<NewsTabKey>(firstWithStories);
  const [target, setTarget] = useState<string | null>(null);
  const [unreadCounts, setUnreadCounts] = useState<
    Partial<Record<NewsTabKey, number>>
  >({});
  const [missedDates, setMissedDates] = useState<string[]>([]);
  const [shared, setShared] = useState(false);
  const router = useRouter();

  const dates = availableDates.length > 0 ? availableDates : [briefing.date];
  const currentIndex = dates.indexOf(briefing.date);
  const older = dates[currentIndex + 1];
  const newer = currentIndex > 0 ? dates[currentIndex - 1] : undefined;

  const activeStories = briefing.tabs[activeTab]?.stories ?? [];
  const totalStories = TABS.reduce(
    (sum, t) => sum + (briefing.tabs[t.key]?.stories.length ?? 0),
    0,
  );

  const recalcUnread = useCallback(() => {
    const counts: Partial<Record<NewsTabKey, number>> = {};
    for (const { key } of TABS) {
      const ids = (briefing.tabs[key]?.stories ?? []).map((s) => s.id);
      counts[key] = getUnreadCount(briefing.date, key, ids);
    }
    setUnreadCounts(counts);
  }, [briefing]);

  useEffect(() => {
    const missed = getMissedDates(briefing.date, dates);
    setMissedDates(isCatchUpDismissed(missed) ? [] : missed);
    setLastVisitDate(briefing.date);
    recalcUnread();
    setActiveTab(firstWithStories);

    // A #story-id link (from the home page) opens that story's tab.
    const id = window.location.hash.slice(1);
    const tab = TABS.find((t) =>
      briefing.tabs[t.key]?.stories.some((s) => s.id === id),
    );
    if (id && tab) {
      setActiveTab(tab.key);
      setTarget(id);
    } else {
      setTarget(null);
    }
  }, [briefing.date]);

  useEffect(() => {
    if (target) {
      document.getElementById(target)?.scrollIntoView({ block: "start" });
    }
  }, [target, activeTab]);

  const handleStoryRead = useCallback(
    (storyId: string) => {
      markStoryRead(briefing.date, storyId);
      recalcUnread();
    },
    [briefing.date, recalcUnread],
  );

  const navigateToDate = useCallback(
    (date: string) => router.push(`/news?date=${date}`),
    [router],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (
        el.tagName === "INPUT" ||
        el.tagName === "TEXTAREA" ||
        el.isContentEditable ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.key === "ArrowLeft" && older) navigateToDate(older);
      else if (e.key === "ArrowRight" && newer) navigateToDate(newer);
      else if (["1", "2", "3"].includes(e.key)) {
        setActiveTab(TABS[Number(e.key) - 1].key);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [older, newer, navigateToDate]);

  const handleShare = async () => {
    const url = window.location.href;
    const title = `Claude Daily — ${formatLongDate(briefing.date)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Cancelled or unsupported: fall through to the clipboard.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // Clipboard blocked.
    }
  };

  const navButton =
    "flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-gray-secondary transition-colors enabled:cursor-pointer enabled:hover:border-claude-orange/60 enabled:hover:text-charcoal disabled:opacity-30";

  return (
    <main className="mx-auto max-w-3xl px-4">
      <div className="flex items-end justify-between gap-4 pb-6 pt-10 sm:pt-14">
        <div>
          <p className="kicker">Daily briefing</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            {formatLongDate(briefing.date)}
          </h1>
          {briefing.kind === "feed" && (
            <p className="mt-2 text-sm text-gray-secondary">
              Headlines straight from the changelog, Anthropic, Hacker News and
              Reddit. No AI summaries.
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 pb-1">
          <button
            onClick={() => older && navigateToDate(older)}
            disabled={!older}
            className={navButton}
            aria-label="Older briefing"
          >
            <Chevron left />
          </button>
          <button
            onClick={() => newer && navigateToDate(newer)}
            disabled={!newer}
            className={navButton}
            aria-label="Newer briefing"
          >
            <Chevron />
          </button>
          <button
            onClick={handleShare}
            className="h-9 cursor-pointer rounded-full border border-line bg-surface px-3 text-sm text-gray-secondary transition-colors hover:border-claude-orange/60 hover:text-charcoal"
          >
            {shared ? "Copied" : "Share"}
          </button>
        </div>
      </div>

      <CatchUpBanner
        missedDates={missedDates}
        onNavigateToDate={navigateToDate}
        onDismiss={() => {
          dismissCatchUp(missedDates);
          setMissedDates([]);
        }}
      />
      {briefing.digest && <DigestBanner digest={briefing.digest} />}
      {briefing.audio_url && <AudioPlayer audioUrl={briefing.audio_url} />}

      <nav
        aria-label="Sections"
        className="sticky top-[5.75rem] z-10 mt-6 flex gap-1 border-b border-line bg-cream/90 backdrop-blur md:top-14"
      >
        {TABS.map(({ key, label }) => {
          const count = briefing.tabs[key]?.stories.length ?? 0;
          const unread = unreadCounts[key] ?? 0;
          const active = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              aria-current={active ? "true" : undefined}
              className={`relative cursor-pointer px-3 py-3 text-sm transition-colors ${
                active
                  ? "font-semibold text-charcoal"
                  : "text-gray-secondary hover:text-charcoal"
              }`}
            >
              {label}
              <span className="ml-1.5 font-mono text-xs font-normal text-gray-secondary">
                {count}
              </span>
              {unread > 0 && !active && (
                <span
                  className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-claude-orange align-middle"
                  aria-label={`${unread} unread`}
                />
              )}
              {active && (
                <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-claude-orange" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="py-2">
        {activeStories.length === 0 ? (
          <div className="py-14 text-center text-sm text-gray-secondary">
            <p>
              {totalStories === 0
                ? "A quiet day: nothing made the cut."
                : "Nothing in this section today."}
            </p>
            <p className="mt-2 flex items-center justify-center gap-3">
              {older && (
                <button
                  onClick={() => navigateToDate(older)}
                  className="cursor-pointer text-claude-orange hover:text-claude-orange-hover"
                >
                  Previous briefing
                </button>
              )}
              <Link
                href="/tips"
                className="text-claude-orange hover:text-claude-orange-hover"
              >
                Browse tips
              </Link>
            </p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {activeStories.map((story, index) => (
              <StoryCard
                key={story.id}
                story={story}
                defaultOpen={target ? story.id === target : index === 0}
                onStoryRead={handleStoryRead}
                date={briefing.date}
              />
            ))}
          </div>
        )}
      </div>

      <p className="pt-6 text-center text-xs text-gray-secondary">
        Generated {new Date(briefing.generated_at).toLocaleString()} ·{" "}
        <span className="kbd">←</span> <span className="kbd">→</span> days ·{" "}
        <span className="kbd">1</span>–<span className="kbd">3</span> sections
      </p>
    </main>
  );
}
