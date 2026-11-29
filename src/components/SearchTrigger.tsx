"use client";

// The overlay lives in SiteHeader; this just asks it to open.
export function SearchTrigger() {
  return (
    <button
      onClick={() => window.dispatchEvent(new Event("open-search"))}
      className="card card-hover flex h-14 w-full max-w-xl cursor-pointer items-center gap-3 px-5 text-left text-gray-secondary"
    >
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="7.5" cy="7.5" r="5" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="M11.5 11.5L16 16"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex-1 truncate">
        Search commands, skills, models, tips…
      </span>
      <span className="kbd hidden sm:inline">⌘K</span>
    </button>
  );
}
