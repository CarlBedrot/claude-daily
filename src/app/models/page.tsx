import type { Metadata } from "next";
import { getModels } from "@/lib/reference";
import { PageHeader } from "@/components/PageHeader";
import { CopyButton } from "@/components/CopyButton";

export const metadata: Metadata = {
  title: "Models",
  description:
    "The current Claude models: which to pick in Claude Code, model IDs, prices, context windows, aliases, and effort levels.",
};

const ROWS: { label: string; key: keyof ReturnType<typeof getModels>["models"][number] }[] = [
  { label: "Input / MTok", key: "input_price" },
  { label: "Output / MTok", key: "output_price" },
  { label: "Context window", key: "context" },
  { label: "Max output", key: "max_output" },
  { label: "Latency", key: "latency" },
  { label: "Thinking", key: "thinking" },
  { label: "Default effort (API)", key: "default_effort" },
];

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className="mb-4 font-serif text-3xl font-semibold tracking-tight"
    >
      {children}
    </h2>
  );
}

export default function ModelsPage() {
  const data = getModels();

  return (
    <main className="mx-auto max-w-6xl px-4">
      <PageHeader
        kicker="Models"
        title="Which Claude, and when"
        lede="Four current models. Start on Opus for most work, drop to Sonnet or Haiku for speed and price, and reach for Fable when the task is hard and long."
        verifiedAt={data.verified_at}
        sourceUrl={data.source}
        sourceLabel="models overview"
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.models.map((m) => (
          <article key={m.id} id={m.id} className="card flex flex-col p-5">
            <p className="kicker">
              /model {m.alias}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold">
              {m.name.replace("Claude ", "")}
            </h2>
            <p className="mt-1 text-sm font-medium leading-snug">{m.tagline}</p>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-gray-secondary">
              {m.pick_when}
            </p>
            <p className="mt-4 font-mono text-sm">
              {m.input_price} <span className="text-gray-secondary">in ·</span>{" "}
              {m.output_price.replace("From ", "")}{" "}
              <span className="text-gray-secondary">out</span>
            </p>
            <div className="mt-3 flex items-center justify-between gap-1 border-t border-line pt-3">
              <code className="font-mono text-xs [overflow-wrap:anywhere]">
                {m.id}
              </code>
              <CopyButton text={m.id} />
            </div>
          </article>
        ))}
      </section>
      <p className="mt-3 max-w-3xl text-xs leading-relaxed text-gray-secondary">
        {data.pricing_note}
      </p>

      <section className="mt-14">
        <H2 id="compare">Side by side</H2>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="px-5 py-3 font-normal text-gray-secondary" />
                {data.models.map((m) => (
                  <th key={m.id} className="px-4 py-3 font-serif text-base">
                    {m.name.replace("Claude ", "")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ROWS.map((row) => (
                <tr key={row.key}>
                  <th className="whitespace-nowrap px-5 py-2.5 font-normal text-gray-secondary">
                    {row.label}
                  </th>
                  {data.models.map((m) => (
                    <td key={m.id} className="px-4 py-2.5 font-mono text-[13px]">
                      {m[row.key]}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th className="whitespace-nowrap px-5 py-2.5 font-normal text-gray-secondary">
                  Fast mode / MTok
                </th>
                {data.models.map((m) => (
                  <td key={m.id} className="px-4 py-2.5 font-mono text-[13px]">
                    {m.fast_mode ?? <span className="text-gray-secondary">—</span>}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="px-5 py-2.5 font-normal text-gray-secondary">
                  Docs
                </th>
                {data.models.map((m) => (
                  <td key={m.id} className="px-4 py-2.5">
                    <a
                      href={m.doc_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-claude-orange hover:text-claude-orange-hover"
                    >
                      Model page ↗
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-14 grid gap-x-10 gap-y-14 lg:grid-cols-2">
        <section>
          <H2 id="aliases">Aliases in Claude Code</H2>
          <div className="card divide-y divide-line">
            {data.aliases.map((a) => (
              <div
                key={a.alias}
                className="flex items-baseline gap-4 px-5 py-3 text-sm"
              >
                <code className="w-20 shrink-0 font-mono font-medium text-claude-orange">
                  {a.alias}
                </code>
                <p className="leading-relaxed text-gray-secondary">
                  {a.behavior}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-secondary">
            {data.alias_note}{" "}
            <a
              href={data.alias_doc_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-claude-orange"
            >
              Model configuration ↗
            </a>
          </p>
        </section>

        <section>
          <H2 id="effort">Effort levels</H2>
          <div className="card divide-y divide-line">
            {data.effort.map((e) => (
              <div
                key={e.level}
                className="flex items-baseline gap-4 px-5 py-3 text-sm"
              >
                <code className="w-20 shrink-0 font-mono font-medium text-claude-orange">
                  {e.level}
                </code>
                <p className="leading-relaxed text-gray-secondary">{e.use}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-secondary">
            {data.effort_note}
          </p>
        </section>

        <section>
          <H2 id="switching">Switching models</H2>
          <div className="card divide-y divide-line">
            {data.switching.map((s) => (
              <div key={s.how} className="px-5 py-3 text-sm">
                <code className="font-mono font-medium [overflow-wrap:anywhere]">
                  {s.how}
                </code>
                <p className="mt-0.5 text-gray-secondary">{s.when}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-secondary">
            {data.fast_mode_note}{" "}
            <a
              href={data.fast_mode_doc_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-claude-orange"
            >
              Fast mode ↗
            </a>
          </p>
        </section>

        <section>
          <H2 id="earlier">Earlier models</H2>
          <div className="card divide-y divide-line">
            {data.earlier.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-baseline justify-between gap-x-4 px-5 py-2.5 text-sm"
              >
                <span>
                  {m.name.replace("Claude ", "")}{" "}
                  <code className="ml-1 font-mono text-xs text-gray-secondary">
                    {m.id}
                  </code>
                </span>
                <span className="font-mono text-xs text-gray-secondary">
                  {m.context} · {m.price}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-secondary">
            Still served, but default to the current lineup. Retirement dates
            are on the{" "}
            <a
              href="https://platform.claude.com/docs/en/about-claude/model-deprecations"
              target="_blank"
              rel="noopener noreferrer"
              className="text-claude-orange"
            >
              deprecations page ↗
            </a>
          </p>
        </section>
      </div>
    </main>
  );
}
