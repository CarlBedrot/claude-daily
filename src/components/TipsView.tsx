"use client";

import { useEffect, useMemo, useState } from "react";
import type { Story } from "@/types/daily";
import { TipCard } from "./TipCard";

const LEVELS = ["all", "beginner", "intermediate", "advanced"] as const;
type Level = (typeof LEVELS)[number];

export function TipsView({ tips }: { tips: Story[] }) {
  const [input, setInput] = useState("");
  const [level, setLevel] = useState<Level>("all");
  const [target, setTarget] = useState<string | null>(null);

  // Open the tip named in the URL hash (links from search and the home page).
  useEffect(() => {
    const read = () => setTarget(window.location.hash.slice(1) || null);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    if (target) {
      document.getElementById(target)?.scrollIntoView({ block: "start" });
    }
  }, [target]);

  const query = input.trim().toLowerCase();
  const visible = useMemo(
    () =>
      tips.filter((t) => {
        if (level !== "all" && t.difficulty !== level) return false;
        if (!query) return true;
        return [t.headline, t.summary, ...(t.actionable_steps ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(query);
      }),
    [tips, level, query],
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: tips.length };
    for (const t of tips) {
      if (t.difficulty) c[t.difficulty] = (c[t.difficulty] ?? 0) + 1;
    }
    return c;
  }, [tips]);

  return (
    <>
      <div className="mb-6 flex flex-col gap-3">
        <div className="card flex h-11 items-center gap-2 px-3">
          <svg
            width="15"
            height="15"
            viewBox="0 0 18 18"
            fill="none"
            className="shrink-0 text-gray-secondary"
          >
            <circle
              cx="7.5"
              cy="7.5"
              r="5"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="M11.5 11.5L16 16"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Filter tips: worktrees, CLAUDE.md, subagents…"
            aria-label="Filter tips"
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-gray-secondary sm:text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {LEVELS.filter((l) => counts[l]).map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              aria-pressed={level === l}
              className={`cursor-pointer rounded-full border px-3 py-1 text-sm capitalize transition-colors ${
                level === l
                  ? "border-charcoal bg-charcoal text-cream"
                  : "border-line text-gray-secondary hover:text-charcoal"
              }`}
            >
              {l}{" "}
              <span className="font-mono text-xs opacity-70">{counts[l]}</span>
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="card px-6 py-10 text-center text-gray-secondary">
          No tips match. Clear the filter to see all {tips.length}.
        </p>
      ) : (
        <div className="card divide-y divide-line px-4 sm:px-6">
          {visible.map((tip) => (
            <TipCard
              key={tip.id}
              story={tip}
              defaultOpen={tip.id === target}
            />
          ))}
        </div>
      )}
    </>
  );
}
