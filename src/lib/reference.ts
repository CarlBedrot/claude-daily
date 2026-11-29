import fs from "fs";
import path from "path";
import type {
  Guide,
  HubResult,
  LinksData,
  ModelsData,
} from "@/types/reference";
import { getTips } from "./data";

const REF_DIR = path.join(process.cwd(), "data", "reference");

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(REF_DIR, file), "utf-8"));
}

export function getGuide(): Guide {
  return readJson<Guide>("guide.json");
}

export function getModels(): ModelsData {
  return readJson<ModelsData>("models.json");
}

export function getLinks(): LinksData {
  return readJson<LinksData>("links.json");
}

// Everything in the hub that isn't dated news, flattened for search.
function buildIndex(): (HubResult & { haystack: string })[] {
  const guide = getGuide();
  const models = getModels();
  const links = getLinks();

  const entries: (HubResult & { extra?: string })[] = [
    ...guide.concepts.map((c) => ({
      kind: "concept" as const,
      title: c.name,
      description: c.tagline,
      href: `/guide#${c.id}`,
      extra: `${c.description} ${c.use_when} ${c.where.join(" ")}`,
    })),
    ...guide.commands.map((c) => ({
      kind: "command" as const,
      title: c.name,
      description: c.description,
      href: `/guide?q=${encodeURIComponent(c.name)}#commands`,
      extra: c.category,
    })),
    ...guide.shortcuts.map((s) => ({
      kind: "shortcut" as const,
      title: s.keys,
      description: s.action,
      href: "/guide#shortcuts",
      extra: s.note,
    })),
    ...guide.cli.map((c) => ({
      kind: "cli" as const,
      title: c.command,
      description: c.description,
      href: "/guide#cli",
    })),
    ...models.models.map((m) => ({
      kind: "model" as const,
      title: m.name,
      description: m.tagline,
      href: `/models#${m.id}`,
      extra: `${m.id} ${m.alias} ${m.pick_when}`,
    })),
    ...links.groups.flatMap((g) =>
      g.links.map((l) => ({
        kind: "link" as const,
        title: l.title,
        description: l.description,
        href: l.url,
        external: true,
        extra: g.title,
      })),
    ),
    ...getTips().map((t) => ({
      kind: "tip" as const,
      title: t.headline,
      description: t.summary,
      href: `/tips#${t.id}`,
      extra: (t.actionable_steps ?? []).join(" "),
    })),
  ];

  return entries.map(({ extra, ...entry }) => ({
    ...entry,
    haystack:
      `${entry.title} ${entry.description} ${extra ?? ""}`.toLowerCase(),
  }));
}

export function searchHub(query: string, limit = 12): HubResult[] {
  const q = query.toLowerCase();
  return buildIndex()
    .filter((e) => e.haystack.includes(q))
    .map(({ haystack, ...entry }) => {
      const title = entry.title.toLowerCase();
      // Title hits first, exact-ish matches before everything else.
      const score = title === q ? 0 : title.startsWith(q) ? 1 : title.includes(q) ? 2 : 3;
      return { entry, score, pos: haystack.indexOf(q) };
    })
    .sort((a, b) => a.score - b.score || a.pos - b.pos)
    .slice(0, limit)
    .map((r) => r.entry);
}
