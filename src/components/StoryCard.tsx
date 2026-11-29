"use client";

import { useState, useEffect } from "react";
import { Story, SourceType } from "@/types/daily";
import { SourceList } from "./SourceList";
import { FootnoteText } from "./FootnoteText";
import { StoryAudioButton } from "./StoryAudioButton";
import { extractDomain, timeAgo } from "@/lib/format";

const SOURCE_LABELS: Record<SourceType, string> = {
  blog: "Blog",
  reddit: "Reddit",
  twitter: "X",
  hackernews: "HN",
};

export function ExpandChevron({ expanded }: { expanded: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      className={`mt-1.5 shrink-0 text-gray-secondary transition-transform duration-200 group-hover:text-claude-orange ${
        expanded ? "rotate-180" : ""
      }`}
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

type StoryCardProps = {
  story: Story;
  defaultOpen?: boolean;
  onStoryRead?: (storyId: string) => void;
  date?: string;
};

export function StoryCard({
  story,
  defaultOpen = false,
  onStoryRead,
  date,
}: StoryCardProps) {
  const [expanded, setExpanded] = useState(defaultOpen);

  useEffect(() => {
    if (defaultOpen) {
      setExpanded(true);
      onStoryRead?.(story.id);
    }
  }, [defaultOpen]);

  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next) onStoryRead?.(story.id);
  };

  // A story with no sources is malformed, but must not crash the page.
  const earliest = story.sources.length
    ? story.sources.reduce((a, s) =>
        s.published_at < a.published_at ? s : a,
      )
    : null;

  return (
    <article id={story.id}>
      <button
        onClick={handleToggle}
        aria-expanded={expanded}
        className="group flex w-full cursor-pointer items-start justify-between gap-4 py-4 text-left"
      >
        <div className="min-w-0">
          {earliest && (
            <p className="kicker">
              <span className="text-claude-orange">
                {SOURCE_LABELS[earliest.type] ?? earliest.type}
              </span>{" "}
              · {timeAgo(earliest.published_at)}
            </p>
          )}
          <h2 className="mt-1 text-pretty font-serif text-xl font-semibold leading-snug [overflow-wrap:anywhere] transition-colors group-hover:text-claude-orange">
            {story.headline}
          </h2>
        </div>
        <ExpandChevron expanded={expanded} />
      </button>

      {expanded && (
        <div className="pb-6">
          {story.summary && (
            <p className="leading-relaxed text-gray-secondary">
              <FootnoteText text={story.summary} sources={story.sources} />
            </p>
          )}

          {story.key_points && story.key_points.length > 0 && (
            <ul className="mt-4 space-y-2">
              {story.key_points.map((point, i) => (
                <li key={i} className="flex items-start gap-3 text-[15px]">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-claude-orange" />
                  <FootnoteText text={point} sources={story.sources} />
                </li>
              ))}
            </ul>
          )}

          {story.perspectives && (
            <p className="mt-4 border-l-2 border-line pl-4 text-[15px] italic leading-relaxed text-gray-secondary">
              <FootnoteText text={story.perspectives} sources={story.sources} />
            </p>
          )}

          {story.impact && (
            <div className="mt-4 rounded-xl bg-claude-orange/8 px-4 py-3">
              <p className="kicker text-claude-orange">Why this matters</p>
              <p className="mt-1 text-[15px] leading-relaxed">{story.impact}</p>
            </div>
          )}

          {story.sources[0] && (
            <a
              href={story.sources[0].url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-block text-sm font-medium text-claude-orange hover:text-claude-orange-hover ${
                story.summary || story.key_points?.length ? "mt-4" : ""
              }`}
            >
              Read on {extractDomain(story.sources[0].url)} ↗
            </a>
          )}

          <div className="mt-3 flex items-center justify-between">
            <SourceList sources={story.sources} />
            {date && <StoryAudioButton date={date} storyId={story.id} />}
          </div>
        </div>
      )}
    </article>
  );
}
