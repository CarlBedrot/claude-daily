import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-xs text-gray-secondary sm:flex-row sm:items-center sm:justify-between">
        <p>
          Claude Daily is an independent, AI-generated briefing. Not affiliated
          with Anthropic. Reference pages are checked against the official docs
          and link back to them.
        </p>
        <div className="flex shrink-0 gap-4">
          <Link href="/links" className="hover:text-charcoal">
            Official links
          </Link>
          <a href="/api/rss" className="hover:text-charcoal">
            RSS
          </a>
        </div>
      </div>
    </footer>
  );
}
