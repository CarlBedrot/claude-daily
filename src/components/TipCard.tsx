"use client";

import { useState, useEffect } from "react";
import { Story } from "@/types/daily";
import { SourceList } from "./SourceList";
import { FootnoteText } from "./FootnoteText";
import { ExpandChevron } from "./StoryCard";

const DIFFICULTY_STYLES = {
  beginner: "bg-ok/15 text-ok",
  intermediate: "bg-warn/15 text-warn",
  advanced: "bg-claude-orange/15 text-claude-orange",
} as const;

type TipCardProps = {
  story: Story;
  defaultOpen?: boolean;
};

export function TipCard({ story, defaultOpen = false }: TipCardProps) {
  const [expanded, setExpanded] = useState(defaultOpen);

  useEffect(() => {
    if (defaultOpen) setExpanded(true);
  }, [defaultOpen]);

  return (
    <article id={story.id}>
      <button
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="group flex w-full cursor-pointer items-start justify-between gap-4 py-4 text-left"
      >
        <div className="min-w-0">
          <h2 className="text-pretty font-serif text-lg font-semibold leading-snug [overflow-wrap:anywhere] transition-colors group-hover:text-claude-orange">
            {story.headline}
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-secondary">
            {story.difficulty && (
              <span
                className={`rounded px-1.5 py-0.5 font-medium capitalize ${DIFFICULTY_STYLES[story.difficulty]}`}
              >
                {story.difficulty}
              </span>
            )}
            {story.estimated_minutes && (
              <span>~{story.estimated_minutes} min</span>
            )}
            {story.author && (
              <span>
                {story.author.name} · {story.author.role}
              </span>
            )}
          </div>
        </div>
        <ExpandChevron expanded={expanded} />
      </button>

      {expanded && (
        <div className="pb-6">
          <p className="text-[15px] leading-relaxed text-gray-secondary">
            <FootnoteText text={story.summary} sources={story.sources} />
          </p>

          {story.actionable_steps && story.actionable_steps.length > 0 && (
            <ol className="mt-4 space-y-2">
              {story.actionable_steps.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-[15px]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-claude-orange/12 font-mono text-[11px] font-medium text-claude-orange">
                    {i + 1}
                  </span>
                  <span className="min-w-0 leading-relaxed [overflow-wrap:anywhere]">{step}</span>
                </li>
              ))}
            </ol>
          )}

          <SourceList sources={story.sources} />
        </div>
      )}
    </article>
  );
}
