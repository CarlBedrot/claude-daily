export function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffH = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffH < 1) return "just now";
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return "yesterday";
  return `${diffD}d ago`;
}

export function extractDomain(url: string): string {
  try {
    const hostname = new URL(url).hostname;
    return hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function faviconUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?sz=32&domain=${domain}`;
}

// Digest text cites stories as "[claude-code-001]". Those ids mean nothing to
// a reader, so drop them (and the space before them) for display.
export function stripStoryRefs(text: string): string {
  return text.replace(/\s*\[[a-z]+(?:-[a-z]+)*-\d+\]/g, "");
}

export function formatLongDate(date: string): string {
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function daysSince(date: string): number {
  const then = new Date(date + "T00:00:00Z").getTime();
  return Math.floor((Date.now() - then) / 86_400_000);
}
