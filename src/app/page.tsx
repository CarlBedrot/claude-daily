import Link from "next/link";
import { redirect } from "next/navigation";
import { getBriefing, getTips } from "@/lib/data";
import { getGuide, getLinks, getModels } from "@/lib/reference";
import { daysSince, formatLongDate, stripStoryRefs } from "@/lib/format";
import { NEWS_TAB_KEYS } from "@/types/daily";
import { SearchTrigger } from "@/components/SearchTrigger";
import { CopyButton } from "@/components/CopyButton";

export const revalidate = 3600;

type PageProps = {
  searchParams: Promise<{ date?: string }>;
};

const ESSENTIAL_COMMANDS = [
  "/init",
  "/plan",
  "/context",
  "/compact",
  "/rewind",
  "/model",
  "/code-review",
  "/skills",
];

function SectionHeading({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 className="font-serif text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <Link
        href={href}
        className="shrink-0 text-sm text-claude-orange hover:text-claude-orange-hover"
      >
        {linkLabel} →
      </Link>
    </div>
  );
}

export default async function Home({ searchParams }: PageProps) {
  // Briefings used to live at /?date=…; keep shared links working.
  const { date } = await searchParams;
  if (date) redirect(`/news?date=${encodeURIComponent(date)}`);

  const briefing = getBriefing();
  const guide = getGuide();
  const models = getModels();
  const links = getLinks();

  const headlines = briefing
    ? // Claude Code first: that is what this site is about.
      (["claude_code", "claude_ai", "community"] as const)
        .flatMap((key) =>
          (briefing.tabs[key]?.stories ?? []).map((story) => ({
            story,
            label: briefing.tabs[key].label,
          })),
        )
        .slice(0, 4)
    : [];
  const storyCount = briefing
    ? NEWS_TAB_KEYS.reduce(
        (n, key) => n + (briefing.tabs[key]?.stories.length ?? 0),
        0,
      )
    : 0;
  const age = briefing ? daysSince(briefing.date) : 0;

  const tips = briefing?.tabs.tips?.stories.length
    ? briefing.tabs.tips.stories
    : getTips();
  const tip = tips[0];

  const lead =
    briefing?.digest &&
    stripStoryRefs(
      typeof briefing.digest === "string"
        ? briefing.digest
        : briefing.digest.lead,
    );
  const themes =
    briefing?.digest && typeof briefing.digest !== "string"
      ? briefing.digest.themes
      : [];

  const extend = guide.concepts.filter((c) => c.group === "extend").slice(0, 6);
  const commands = ESSENTIAL_COMMANDS.flatMap(
    (name) => guide.commands.find((c) => c.name === name) ?? [],
  );
  const featured = links.groups.flatMap((g) =>
    g.links.filter((l) => l.featured),
  );

  return (
    <main className="mx-auto max-w-6xl px-4">
      <section className="pb-10 pt-12 sm:pt-20">
        <p className="kicker">The Claude Code hub</p>
        <h1 className="mt-3 max-w-3xl text-balance font-serif text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
          Everything Claude Code,{" "}
          <span className="text-claude-orange">in one place.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-gray-secondary">
          Skills, hooks, MCP, commands, the current models, and what changed
          today. Checked against Anthropic&apos;s docs and linked back to them.
        </p>
        <div className="mt-8">
          <SearchTrigger />
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <div className="card p-6 sm:p-7 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="kicker">
              {age <= 1 ? "Today's briefing" : "Latest briefing"}
              {briefing && ` · ${formatLongDate(briefing.date)}`}
            </p>
            {age > 2 && (
              <span className="rounded-full bg-warn/15 px-2.5 py-0.5 text-xs font-medium text-warn">
                {age} days old
              </span>
            )}
          </div>

          {briefing ? (
            <>
              {lead && (
                <p className="mt-4 text-pretty font-serif text-xl leading-snug sm:text-2xl">
                  {lead}
                </p>
              )}
              {themes.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {themes.map((theme) => (
                    <span
                      key={theme}
                      className="rounded-full bg-claude-orange/10 px-2.5 py-0.5 text-xs font-medium text-claude-orange"
                    >
                      {theme}
                    </span>
                  ))}
                </div>
              )}
              {headlines.length > 0 && (
                <ul className="mt-6 divide-y divide-line border-t border-line">
                  {headlines.map(({ story, label }) => (
                    <li key={story.id}>
                      <Link
                        href={`/news?date=${briefing.date}#${story.id}`}
                        className="group flex items-baseline gap-3 py-3"
                      >
                        <span className="w-24 shrink-0 font-mono text-[11px] uppercase tracking-wider text-gray-secondary">
                          {label}
                        </span>
                        <span className="font-medium leading-snug group-hover:text-claude-orange">
                          {story.headline}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href="/news"
                className="mt-5 inline-block text-sm font-medium text-claude-orange hover:text-claude-orange-hover"
              >
                Read the full briefing
                {storyCount > 0 && ` (${storyCount} stories)`} →
              </Link>
            </>
          ) : (
            <p className="mt-4 text-gray-secondary">
              No briefing has been generated yet. The guide, models, and tips
              below don&apos;t depend on it.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-5">
          {tip && (
            <Link href={`/tips#${tip.id}`} className="card block p-6">
              <p className="kicker">Tip of the day</p>
              <h3 className="mt-3 font-serif text-lg font-semibold leading-snug">
                {tip.headline}
              </h3>
              {tip.actionable_steps?.[0] && (
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-secondary">
                  {tip.actionable_steps[0]}
                </p>
              )}
              <p className="mt-3 text-sm text-claude-orange">
                All {getTips().length} tips →
              </p>
            </Link>
          )}

          <div className="card flex-1 p-6">
            <div className="flex items-baseline justify-between">
              <p className="kicker">Current models</p>
              <Link
                href="/models"
                className="text-sm text-claude-orange hover:text-claude-orange-hover"
              >
                Compare →
              </Link>
            </div>
            <ul className="mt-3 divide-y divide-line">
              {models.models.map((m) => (
                <li key={m.id}>
                  <Link
                    href={`/models#${m.id}`}
                    className="group flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="font-medium group-hover:text-claude-orange">
                      {m.name.replace("Claude ", "")}
                    </span>
                    <span className="font-mono text-xs text-gray-secondary">
                      {m.input_price.replace("From ", "")} /{" "}
                      {m.output_price.replace("From ", "")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-gray-secondary">
              Input / output per million tokens.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <SectionHeading
          title="Make Claude Code yours"
          href="/guide"
          linkLabel="Full guide"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {extend.map((c) => (
            <Link key={c.id} href={`/guide#${c.id}`} className="card block p-5">
              <h3 className="font-serif text-lg font-semibold">{c.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-secondary">
                {c.tagline}
              </p>
              <p className="mt-3 truncate font-mono text-xs text-claude-orange">
                {c.where[0]}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <SectionHeading
          title="Commands worth knowing"
          href="/guide#commands"
          linkLabel={`All ${guide.commands.length}`}
        />
        <div className="card divide-y divide-line">
          {commands.map((c) => (
            <div
              key={c.name}
              className="flex items-center gap-3 px-4 py-3 sm:px-5"
            >
              <code className="w-32 shrink-0 font-mono text-sm font-medium text-claude-orange">
                {c.name}
              </code>
              <p className="min-w-0 flex-1 text-sm leading-snug text-gray-secondary">
                {c.description}
              </p>
              <CopyButton text={c.name} />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <SectionHeading
          title="Straight from the source"
          href="/links"
          linkLabel="All links"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card block p-5"
            >
              <h3 className="font-medium">
                {l.title} <span className="text-gray-secondary">↗</span>
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-secondary">
                {l.description}
              </p>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
