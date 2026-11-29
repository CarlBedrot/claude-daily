type PageHeaderProps = {
  kicker: string;
  title: string;
  lede: string;
  verifiedAt?: string;
  sourceUrl?: string;
  sourceLabel?: string;
};

function formatVerified(date: string): string {
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function PageHeader({
  kicker,
  title,
  lede,
  verifiedAt,
  sourceUrl,
  sourceLabel = "official docs",
}: PageHeaderProps) {
  return (
    <div className="pb-8 pt-10 sm:pt-14">
      <p className="kicker">{kicker}</p>
      <h1 className="mt-2 text-balance font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
        {title}
      </h1>
      <p className="mt-3 max-w-2xl text-pretty text-lg leading-relaxed text-gray-secondary">
        {lede}
      </p>
      {verifiedAt && (
        <p className="mt-4 inline-flex flex-wrap items-center gap-x-1.5 text-xs text-gray-secondary">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-ok" />
          Checked against the{" "}
          {sourceUrl ? (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-line underline-offset-2 hover:text-charcoal"
            >
              {sourceLabel}
            </a>
          ) : (
            sourceLabel
          )}{" "}
          on {formatVerified(verifiedAt)}. Details change; follow the links for
          the current word.
        </p>
      )}
    </div>
  );
}
