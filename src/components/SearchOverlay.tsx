"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { SearchResult } from "@/lib/data";
import type { HubResult, HubResultKind } from "@/types/reference";

type SearchOverlayProps = {
  onClose: () => void;
};

type Row =
  | { type: "hub"; item: HubResult }
  | { type: "news"; item: SearchResult };

const KIND_LABELS: Record<HubResultKind, string> = {
  concept: "Guide",
  command: "Command",
  shortcut: "Shortcut",
  cli: "CLI",
  model: "Model",
  link: "Link",
  tip: "Tip",
};

const SUGGESTIONS = ["skills", "hooks", "/compact", "opus", "plan mode", "MCP"];

function formatDate(date: string) {
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function SearchOverlay({ onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const requestId = useRef(0);
  const router = useRouter();

  useEffect(() => {
    inputRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const search = useCallback(async (q: string) => {
    const id = ++requestId.current;
    if (q.trim().length < 2) {
      setRows([]);
      setSearched(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`);
      const data: { hub: HubResult[]; results: SearchResult[] } =
        await res.json();
      // A slower earlier request must not overwrite a newer one.
      if (id !== requestId.current) return;
      setRows([
        ...data.hub.map((item) => ({ type: "hub" as const, item })),
        ...data.results.map((item) => ({ type: "news" as const, item })),
      ]);
      setActive(0);
      setSearched(true);
    } catch {
      if (id === requestId.current) {
        setRows([]);
        setSearched(true);
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), 200);
    return () => clearTimeout(timer);
  }, [query, search]);

  const open = useCallback(
    (row: Row) => {
      if (row.type === "news") {
        router.push(`/news?date=${row.item.date}`);
      } else if (row.item.external) {
        window.open(row.item.href, "_blank", "noopener,noreferrer");
      } else {
        router.push(row.item.href);
      }
      onClose();
    },
    [router, onClose],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((i) => Math.min(i + 1, rows.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && rows[active]) {
        e.preventDefault();
        open(rows[active]);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, rows, active, open]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const highlightMatch = (text: string) => {
    const q = query.trim();
    if (!q) return text;
    const regex = new RegExp(
      `(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
      "gi",
    );
    return text.split(regex).map((part, i) =>
      i % 2 === 1 ? (
        <mark
          key={i}
          className="rounded bg-claude-orange/20 px-0.5 text-charcoal"
        >
          {part}
        </mark>
      ) : (
        part
      ),
    );
  };

  const firstNews = rows.findIndex((r) => r.type === "news");

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      className="fixed inset-0 z-50 flex h-dvh items-start justify-center bg-black/45 px-4 pt-[10vh] backdrop-blur-sm"
    >
      <div className="card flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            className="shrink-0 text-gray-secondary"
          >
            <circle
              cx="7.5"
              cy="7.5"
              r="5"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M11.5 11.5L16 16"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands, models, tips, news…"
            className="flex-1 bg-transparent text-base text-charcoal outline-none placeholder:text-gray-secondary"
          />
          <button onClick={onClose} className="kbd cursor-pointer">
            Esc
          </button>
        </div>

        <div ref={listRef} className="flex-1 overflow-y-auto">
          {!searched && !loading && (
            <div className="px-4 py-6">
              <p className="kicker mb-3">Try</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setQuery(s)}
                    className="cursor-pointer rounded-full border border-line px-3 py-1 text-sm text-gray-secondary transition-colors hover:border-claude-orange/60 hover:text-charcoal"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading && rows.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-gray-secondary">
              Searching…
            </p>
          )}

          {!loading && searched && rows.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-gray-secondary">
              Nothing matches &ldquo;{query.trim()}&rdquo;. Try a command name
              or a broader term.
            </p>
          )}

          {rows.map((row, i) => (
            <div key={i}>
              {i === 0 && row.type === "hub" && (
                <p className="kicker px-4 pb-1 pt-3">Reference and tips</p>
              )}
              {i === firstNews && (
                <p className="kicker px-4 pb-1 pt-3">News archive</p>
              )}
              <button
                data-index={i}
                onClick={() => open(row)}
                onMouseMove={() => setActive(i)}
                className={`flex w-full cursor-pointer items-start gap-3 px-4 py-2.5 text-left ${
                  i === active ? "bg-cream-dark/70" : ""
                }`}
              >
                <span className="mt-0.5 w-[68px] shrink-0 font-mono text-[10px] uppercase tracking-wider text-claude-orange">
                  {row.type === "hub"
                    ? KIND_LABELS[row.item.kind]
                    : formatDate(row.item.date)}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-sm font-medium leading-snug text-charcoal ${
                      row.type === "hub" &&
                      ["command", "cli", "shortcut"].includes(row.item.kind)
                        ? "font-mono"
                        : ""
                    }`}
                  >
                    {highlightMatch(
                      row.type === "hub"
                        ? row.item.title
                        : row.item.story.headline,
                    )}
                    {row.type === "hub" && row.item.external && (
                      <span className="ml-1 text-gray-secondary">↗</span>
                    )}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-gray-secondary">
                    {highlightMatch(
                      row.type === "hub"
                        ? row.item.description
                        : row.item.matchContext,
                    )}
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>

        <div className="hidden items-center gap-4 border-t border-line px-4 py-2 text-xs text-gray-secondary sm:flex">
          <span>
            <span className="kbd">↑</span> <span className="kbd">↓</span> move
          </span>
          <span>
            <span className="kbd">↵</span> open
          </span>
        </div>
      </div>
    </div>
  );
}
