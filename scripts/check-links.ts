// Checks that every URL in data/reference/*.json still resolves.
// Run with `npm run check-links` before bumping a file's `verified_at`.
import fs from "fs";
import path from "path";

const REF_DIR = path.join(process.cwd(), "data", "reference");
const CONCURRENCY = 6;

function collectUrls(value: unknown, found: Set<string>): void {
  if (typeof value === "string") {
    if (/^https?:\/\//.test(value)) found.add(value);
  } else if (Array.isArray(value)) {
    value.forEach((v) => collectUrls(v, found));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((v) => collectUrls(v, found));
  }
}

async function check(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: { "User-Agent": "link-checker" },
      signal: AbortSignal.timeout(20_000),
    });
    // 403/429 usually mean "no bots", not "page gone".
    if (res.ok || res.status === 403 || res.status === 429) return null;
    return `${res.status} ${url}`;
  } catch (err) {
    return `unreachable ${url} (${err instanceof Error ? err.message : err})`;
  }
}

async function main() {
  const urls = new Set<string>();
  for (const file of fs.readdirSync(REF_DIR).filter((f) => f.endsWith(".json"))) {
    collectUrls(JSON.parse(fs.readFileSync(path.join(REF_DIR, file), "utf-8")), urls);
  }

  const queue = [...urls];
  const failures: string[] = [];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let url = queue.pop(); url; url = queue.pop()) {
        const failure = await check(url);
        if (failure) failures.push(failure);
      }
    }),
  );

  console.log(`Checked ${urls.size} URLs, ${failures.length} failed.`);
  failures.sort().forEach((f) => console.log("  " + f));
  process.exit(failures.length ? 1 : 0);
}

main();
