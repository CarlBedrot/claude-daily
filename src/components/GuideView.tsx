"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Concept, ConceptGroup, Guide } from "@/types/reference";
import { CopyButton } from "./CopyButton";

const GROUPS: { key: ConceptGroup; title: string; blurb: string }[] = [
  {
    key: "extend",
    title: "Extend Claude",
    blurb: "Teach it your project and give it new abilities.",
  },
  {
    key: "work",
    title: "Work in a session",
    blurb: "Stay in control of what Claude does and remembers.",
  },
  {
    key: "scale",
    title: "Scale up",
    blurb: "Run more than one Claude, or run it without you.",
  },
];

const SECTIONS = [
  { id: "concepts", label: "Concepts" },
  { id: "commands", label: "Commands" },
  { id: "shortcuts", label: "Shortcuts" },
  { id: "cli", label: "CLI" },
  { id: "permission-modes", label: "Permission modes" },
  { id: "install", label: "Install" },
];

function matches(query: string, ...fields: (string | undefined)[]): boolean {
  if (!query) return true;
  return fields.some((f) => f?.toLowerCase().includes(query));
}

function ConceptCard({ concept }: { concept: Concept }) {
  return (
    <article id={concept.id} className="card flex flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 className="font-serif text-xl font-semibold">{concept.name}</h4>
        {concept.try && (
          <span className="flex items-center gap-1">
            <code className="font-mono text-sm text-claude-orange">
              {concept.try}
            </code>
            <CopyButton text={concept.try} />
          </span>
        )}
      </div>
      <p className="mt-1 font-medium text-charcoal">{concept.tagline}</p>
      <p className="mt-3 text-sm leading-relaxed text-gray-secondary">
        {concept.description}
      </p>

      <dl className="mt-4 grid flex-1 content-start gap-x-6 gap-y-3 text-sm sm:grid-cols-2 xl:grid-cols-1">
        <div>
          <dt className="kicker mb-1">Use it for</dt>
          <dd className="leading-relaxed">{concept.use_when}</dd>
        </div>
        <div>
          <dt className="kicker mb-1">Example</dt>
          <dd className="leading-relaxed">{concept.example}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        {concept.where.map((w) => (
          <code key={w} className="code-chip">
            {w}
          </code>
        ))}
        <a
          href={concept.doc_url}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto shrink-0 text-sm text-claude-orange hover:text-claude-orange-hover"
        >
          Docs ↗
        </a>
      </div>
    </article>
  );
}

function SectionTitle({
  id,
  title,
  count,
}: {
  id: string;
  title: string;
  count?: number;
}) {
  return (
    <h2
      id={id}
      className="mb-4 flex items-baseline gap-3 font-serif text-3xl font-semibold tracking-tight"
    >
      {title}
      {count !== undefined && (
        <span className="font-mono text-sm font-normal text-gray-secondary">
          {count}
        </span>
      )}
    </h2>
  );
}

export function GuideView({ guide }: { guide: Guide }) {
  const params = useSearchParams();
  const [input, setInput] = useState(params.get("q") ?? "");

  // Arriving from site search with ?q= should apply even if already here.
  useEffect(() => {
    const q = params.get("q");
    if (q !== null) setInput(q);
    // This view renders on the client (useSearchParams), so the browser's own
    // jump to #hash ran before the target existed. Do it again now.
    const id = window.location.hash.slice(1);
    if (id) {
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView({ block: "start" }),
      );
    }
  }, [params]);

  const query = input.trim().toLowerCase();

  const concepts = useMemo(
    () =>
      guide.concepts.filter((c) =>
        matches(
          query,
          c.name,
          c.tagline,
          c.description,
          c.use_when,
          c.example,
          ...c.where,
        ),
      ),
    [guide, query],
  );
  const commands = useMemo(
    () =>
      guide.commands.filter((c) =>
        matches(query, c.name, c.description, c.category),
      ),
    [guide, query],
  );
  const shortcuts = guide.shortcuts.filter((s) =>
    matches(query, s.keys, s.action, s.note),
  );
  const cli = guide.cli.filter((c) => matches(query, c.command, c.description));
  const modes = guide.permission_modes.filter((m) =>
    matches(query, m.mode, m.runs, m.best_for),
  );

  const commandCategories = [...new Set(commands.map((c) => c.category))];
  const nothing =
    concepts.length +
      commands.length +
      shortcuts.length +
      cli.length +
      modes.length ===
    0;

  return (
    <div className="lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
      <aside className="hidden lg:block">
        <nav
          aria-label="On this page"
          className="sticky top-24 flex flex-col gap-1 text-sm"
        >
          <p className="kicker mb-2">On this page</p>
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="rounded-md px-2 py-1 text-gray-secondary transition-colors hover:bg-cream-dark hover:text-charcoal"
            >
              {s.label}
            </a>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-[5.75rem] z-10 -mx-1 mb-8 bg-cream/90 px-1 py-2 backdrop-blur md:top-14">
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
              placeholder="Filter this page: hooks, /compact, worktree…"
              aria-label="Filter the guide"
              className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-gray-secondary sm:text-sm"
            />
            {input && (
              <button
                onClick={() => setInput("")}
                className="cursor-pointer text-xs text-gray-secondary hover:text-charcoal"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {nothing && (
          <p className="card px-6 py-10 text-center text-gray-secondary">
            Nothing here matches &ldquo;{input.trim()}&rdquo;. The{" "}
            <a
              href="https://code.claude.com/docs/en/commands"
              target="_blank"
              rel="noopener noreferrer"
              className="text-claude-orange"
            >
              full command reference
            </a>{" "}
            covers everything this page leaves out.
          </p>
        )}

        {concepts.length > 0 && (
          <section className="mb-14">
            <SectionTitle id="concepts" title="Concepts" />
            {GROUPS.map((group) => {
              const items = concepts.filter((c) => c.group === group.key);
              if (items.length === 0) return null;
              return (
                <div key={group.key} className="mb-8">
                  <h3 className="font-serif text-xl font-semibold">
                    {group.title}
                  </h3>
                  <p className="mb-4 text-sm text-gray-secondary">
                    {group.blurb}
                  </p>
                  <div className="grid gap-4 xl:grid-cols-2">
                    {items.map((c) => (
                      <ConceptCard key={c.id} concept={c} />
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {commands.length > 0 && (
          <section className="mb-14">
            <SectionTitle
              id="commands"
              title="Commands"
              count={commands.length}
            />
            <p className="-mt-2 mb-5 text-sm text-gray-secondary">
              Type <span className="kbd">/</span> at the start of the prompt.
              Entries marked{" "}
              <span className="rounded bg-claude-orange/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-claude-orange">
                skill
              </span>{" "}
              are bundled skills: prompts Claude follows, not fixed logic.
            </p>
            <div className="flex flex-col gap-6">
              {commandCategories.map((category) => (
                <div key={category}>
                  <p className="kicker mb-2">{category}</p>
                  <div className="card divide-y divide-line">
                    {commands
                      .filter((c) => c.category === category)
                      .map((c) => (
                        <div
                          key={c.name}
                          className="flex items-start gap-2 px-4 py-3 sm:px-5"
                        >
                          <div className="min-w-0 flex-1 sm:flex sm:gap-4">
                            <div className="shrink-0 sm:w-52">
                              <code className="font-mono text-sm font-medium text-claude-orange">
                                {c.name}
                              </code>
                              {c.skill && (
                                <span className="ml-2 rounded bg-claude-orange/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-claude-orange">
                                  skill
                                </span>
                              )}
                              {c.args && (
                                <code className="block font-mono text-xs text-gray-secondary [overflow-wrap:anywhere]">
                                  {c.args}
                                </code>
                              )}
                            </div>
                            <p className="mt-1 text-sm leading-relaxed text-gray-secondary sm:mt-0">
                              {c.description}
                            </p>
                          </div>
                          <CopyButton text={c.name} />
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {shortcuts.length > 0 && (
          <section className="mb-14">
            <SectionTitle id="shortcuts" title="Shortcuts" />
            {!query && (
              <div className="mb-5 grid gap-3 sm:grid-cols-3">
                {guide.prefixes.map((p) => (
                  <div key={p.key} className="card p-4">
                    <span className="kbd text-base">{p.key}</span>
                    <p className="mt-2 font-medium">{p.action}</p>
                    <p className="text-sm text-gray-secondary">{p.note}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="card divide-y divide-line">
              {shortcuts.map((s) => (
                <div
                  key={s.keys}
                  className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-4 sm:px-5"
                >
                  <div className="shrink-0 sm:w-52">
                    <span className="kbd">{s.keys}</span>
                  </div>
                  <p className="text-sm leading-relaxed">
                    <span className="font-medium">{s.action}</span>
                    {s.note && (
                      <span className="text-gray-secondary"> — {s.note}</span>
                    )}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-secondary">
              On macOS, Option shortcuts need Option set as Meta in your
              terminal.{" "}
              <a
                href="https://code.claude.com/docs/en/interactive-mode"
                target="_blank"
                rel="noopener noreferrer"
                className="text-claude-orange"
              >
                Every shortcut ↗
              </a>
            </p>
          </section>
        )}

        {cli.length > 0 && (
          <section className="mb-14">
            <SectionTitle id="cli" title="CLI" />
            <div className="card divide-y divide-line">
              {cli.map((c) => (
                <div
                  key={c.command}
                  className="flex items-start gap-2 px-4 py-3 sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <code className="font-mono text-sm font-medium [overflow-wrap:anywhere]">
                      <span className="select-none text-gray-secondary">
                        ${" "}
                      </span>
                      {c.command}
                    </code>
                    <p className="mt-0.5 text-sm leading-relaxed text-gray-secondary">
                      {c.description}
                    </p>
                  </div>
                  <CopyButton text={c.command} />
                </div>
              ))}
            </div>
          </section>
        )}

        {modes.length > 0 && (
          <section className="mb-14">
            <SectionTitle id="permission-modes" title="Permission modes" />
            <p className="-mt-2 mb-5 text-sm text-gray-secondary">
              Cycle with <span className="kbd">Shift+Tab</span>, or start with{" "}
              <code className="code-chip">--permission-mode</code>.
            </p>
            <div className="card divide-y divide-line">
              {modes.map((m) => (
                <div
                  key={m.mode}
                  className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-[170px_1fr_1fr] sm:gap-4 sm:px-5"
                >
                  <code className="font-mono font-medium text-claude-orange">
                    {m.mode}
                  </code>
                  <p className="leading-relaxed">{m.runs}</p>
                  <p className="leading-relaxed text-gray-secondary">
                    {m.best_for}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {!query && (
          <section className="mb-6">
            <SectionTitle id="install" title="Install" />
            <div className="card divide-y divide-line">
              {guide.install.map((i) => (
                <div
                  key={i.platform}
                  className="flex items-start gap-2 px-4 py-3 sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="kicker mb-1">{i.platform}</p>
                    <code className="font-mono text-sm [overflow-wrap:anywhere]">
                      {i.command}
                    </code>
                  </div>
                  <CopyButton text={i.command} />
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-secondary">
              Read an install script before piping it to a shell.{" "}
              <a
                href="https://code.claude.com/docs/en/quickstart"
                target="_blank"
                rel="noopener noreferrer"
                className="text-claude-orange"
              >
                Quickstart ↗
              </a>
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
