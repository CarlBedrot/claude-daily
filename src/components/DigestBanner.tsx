import { Digest } from "@/types/daily";
import { stripStoryRefs } from "@/lib/format";

type DigestBannerProps = { digest: string | Digest };

export function DigestBanner({ digest }: DigestBannerProps) {
  const lead = stripStoryRefs(
    typeof digest === "string" ? digest : digest.lead,
  );
  const themes = typeof digest === "string" ? [] : digest.themes;
  const summary =
    typeof digest === "string" ? "" : stripStoryRefs(digest.summary ?? "");

  return (
    <div className="card p-5 sm:p-6">
      <p className="text-pretty font-serif text-lg leading-snug sm:text-xl">
        {lead}
      </p>
      {summary && (
        <p className="mt-3 text-sm leading-relaxed text-gray-secondary">
          {summary}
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
    </div>
  );
}
