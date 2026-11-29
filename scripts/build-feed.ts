// Builds a daily briefing from raw items without calling any model.
// Used when NEWS_MODE=feed (or no ANTHROPIC_API_KEY): headlines and links
// straight from the sources, ranked by simple rules, and no digest.
import { RawItem } from "./sources/types";
import { DailyBriefing, Source, SourceType, Story } from "../src/types/daily";

const MAX_PER_TAB = 8;
const MIN_REDDIT_SCORE = 15;
const MIN_REDDIT_FALLBACK = 4;
const SUMMARY_CHARS = 260;
const MAX_CHANGELOG_POINTS = 6;

const CLAUDE_CODE = /claude[\s-]?code|claude\.md|\bskills?\b|\bhooks?\b|\bmcp\b|subagent|plugin/i;

function toSourceType(t: RawItem["source_type"]): SourceType {
  return t === "changelog" ? "blog" : t;
}

function toSource(item: RawItem): Source {
  return {
    type: toSourceType(item.source_type),
    title: item.title,
    url: item.url,
    published_at: item.published_at,
  };
}

function clean(text: string): string {
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1") // markdown links/images
    .replace(/[*_#>]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6)).replace(/[,.;:\s]+$/, "") + "…";
}

function summaryFor(item: RawItem): string {
  const body = clean(item.content);
  // The blog fetcher repeats the title as content; HN content is just stats.
  if (!body || body.toLowerCase() === clean(item.title).toLowerCase()) return "";
  return truncate(body, SUMMARY_CHARS);
}

function story(id: string, item: RawItem): Story {
  const s: Story = {
    id,
    headline: clean(item.title),
    summary: summaryFor(item),
    sources: [toSource(item)],
  };
  const hnUrl = item.metadata?.hn_url;
  if (item.source_type === "hackernews" && typeof hnUrl === "string" && hnUrl !== item.url) {
    s.sources.push({ ...toSource(item), title: "Hacker News discussion", url: hnUrl });
  }
  return s;
}

function firstSentence(bullet: string): string {
  return bullet.split(/(?<=[.;])\s|:\s/)[0].replace(/[.;]$/, "");
}

// All changelog versions become one story, headlined by what was added
// rather than by a version number. Fix-only releases produce no story.
function changelogStory(items: RawItem[]): Story | null {
  const versions = items
    .map((item) => ({
      item,
      version: String(item.metadata?.version ?? ""),
      bullets: Array.isArray(item.metadata?.bullets)
        ? (item.metadata.bullets as string[])
        : item.content.split(". "),
    }))
    .sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));
  if (versions.length === 0) return null;

  const notable = versions.flatMap((v, i) =>
    v.bullets
      .filter((b) => /^(Added|New|Introduced|Improved|Changed)\b/i.test(b))
      .map((b) => ({ text: b, ref: i + 1 })),
  );
  if (notable.length === 0) return null;

  const fixes = versions.reduce(
    (n, v) => n + v.bullets.filter((b) => /^Fixed\b/i.test(b)).length,
    0,
  );

  const lead = firstSentence(notable[0].text)
    .replace(/`/g, "")
    .replace(/^Added\s+/i, "")
    .replace(/^(New|Introduced)\s+/i, "new ");
  const headline = truncate(`Claude Code adds ${lead}`, 110);

  const range =
    versions.length === 1
      ? `v${versions[0].version}`
      : `v${versions[versions.length - 1].version} to v${versions[0].version}`;
  const plural = (n: number, word: string, suffix = "s") =>
    `${n} ${word}${n === 1 ? "" : suffix}`;
  const summary =
    `${versions.length === 1 ? "One release" : `${versions.length} releases`} (${range}): ` +
    plural(notable.length, "addition") +
    (fixes > 0 ? ` and ${plural(fixes, "fix", "es")}` : "") +
    ". The highlights are below; full notes in the changelog [1].";

  return {
    id: "claude-code-changelog",
    headline,
    summary,
    key_points: notable
      .slice(0, MAX_CHANGELOG_POINTS)
      .map((p) => `${truncate(p.text, 200)} [${p.ref}]`),
    sources: versions.map((v) => ({
      type: "blog" as const,
      title: `Claude Code v${v.version} changelog`,
      url: v.item.url,
      published_at: v.item.published_at,
    })),
  };
}

function byDateDesc(a: RawItem, b: RawItem): number {
  return b.published_at.localeCompare(a.published_at);
}

function byScoreDesc(a: RawItem, b: RawItem): number {
  return (b.score ?? 0) - (a.score ?? 0) || byDateDesc(a, b);
}

function scoreOf(item: RawItem): number {
  const points = item.metadata?.points;
  return item.score ?? (typeof points === "number" ? points : 0);
}

export function buildFeedBriefing(items: RawItem[]): DailyBriefing {
  const changelog = items.filter((i) => i.source_type === "changelog");
  const blog = items.filter((i) => i.source_type === "blog").sort(byDateDesc);
  const social = items
    .filter((i) => ["reddit", "hackernews", "twitter"].includes(i.source_type))
    .map((i) => ({ ...i, score: scoreOf(i) }));

  // Reddit's "new" listing is mostly unvoted posts. Keep the upvoted ones;
  // on a slow day fall back to a lower bar rather than showing nothing.
  const reddit = social.filter((i) => i.source_type === "reddit");
  const strong = reddit.filter((i) => (i.score ?? 0) >= MIN_REDDIT_SCORE);
  const keptReddit = strong.length >= 3
    ? strong
    : reddit.filter((i) => (i.score ?? 0) >= MIN_REDDIT_FALLBACK);
  const ranked = [
    ...social.filter((i) => i.source_type !== "reddit"),
    ...keptReddit,
  ].sort(byScoreDesc);

  const code: RawItem[] = [];
  const general: RawItem[] = [...blog];
  const community: RawItem[] = [];
  for (const item of ranked) {
    if (CLAUDE_CODE.test(item.title)) code.push(item);
    else if (item.source_type === "hackernews") general.push(item);
    else community.push(item);
  }
  // Official posts about Claude Code belong with Claude Code.
  for (const item of blog) {
    if (/claude[\s-]?code/i.test(item.title)) {
      general.splice(general.indexOf(item), 1);
      code.unshift(item);
    }
  }

  const stories = (prefix: string, list: RawItem[], lead?: Story | null) => {
    const out = lead ? [lead] : [];
    for (const item of list) {
      if (out.length >= MAX_PER_TAB) break;
      out.push(story(`${prefix}-${String(out.length + 1).padStart(3, "0")}`, item));
    }
    return out;
  };

  const now = new Date();
  return {
    date: now.toISOString().split("T")[0],
    generated_at: now.toISOString(),
    kind: "feed",
    tabs: {
      claude_code: { label: "Claude Code", stories: stories("claude-code", code, changelogStory(changelog)) },
      claude_ai: { label: "Claude.ai", stories: stories("claude-ai", general) },
      community: { label: "Community", stories: stories("community", community) },
      tips: { label: "Tips", stories: [] },
    },
  };
}
