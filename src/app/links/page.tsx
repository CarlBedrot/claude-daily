import type { Metadata } from "next";
import { getLinks } from "@/lib/reference";
import { extractDomain } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Links",
  description:
    "Every official Claude Code link worth bookmarking: docs, changelog, skills, plugins, MCP, models, pricing, and community.",
};

export default function LinksPage() {
  const data = getLinks();

  return (
    <main className="mx-auto max-w-6xl px-4">
      <PageHeader
        kicker="Links"
        title="The official sources"
        lede="Where Anthropic publishes things, grouped by what you are trying to do. Everything opens in a new tab."
        verifiedAt={data.verified_at}
        sourceLabel="live sites"
      />

      <nav
        aria-label="Sections"
        className="mb-10 flex flex-wrap gap-2 text-sm"
      >
        {data.groups.map((g) => (
          <a
            key={g.id}
            href={`#${g.id}`}
            className="rounded-full border border-line px-3 py-1 text-gray-secondary transition-colors hover:border-claude-orange/60 hover:text-charcoal"
          >
            {g.title}
          </a>
        ))}
      </nav>

      <div className="flex flex-col gap-12">
        {data.groups.map((g) => (
          <section key={g.id}>
            <h2
              id={g.id}
              className="mb-4 font-serif text-2xl font-semibold tracking-tight"
            >
              {g.title}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.links.map((l) => (
                <a
                  key={l.url + l.title}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card flex flex-col p-5"
                >
                  <h3 className="font-medium">
                    {l.title} <span className="text-gray-secondary">↗</span>
                  </h3>
                  <p className="mt-1 flex-1 text-sm leading-relaxed text-gray-secondary">
                    {l.description}
                  </p>
                  <p className="mt-3 truncate font-mono text-xs text-gray-secondary">
                    {extractDomain(l.url)}
                  </p>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
