"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchOverlay } from "./SearchOverlay";

const NAV = [
  { href: "/", label: "Today" },
  { href: "/news", label: "News" },
  { href: "/guide", label: "Guide" },
  { href: "/models", label: "Models" },
  { href: "/tips", label: "Tips" },
  { href: "/links", label: "Links" },
];

function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Private mode: the toggle still works for this page view.
    }
  };

  return { dark, toggle };
}

function Mark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <g
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="text-claude-orange"
      >
        <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
      </g>
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { dark, toggle } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    const onOpen = () => setSearchOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-search", onOpen);
    };
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
    <header className="sticky top-0 z-30 border-b border-line bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Mark />
          <span className="font-serif text-[17px] font-bold tracking-tight">
            Claude Daily
          </span>
        </Link>

        <nav
          aria-label="Main"
          className="hidden flex-1 items-center gap-0.5 md:flex"
        >
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                isActive(href)
                  ? "bg-cream-dark font-medium text-charcoal"
                  : "text-gray-secondary hover:text-charcoal"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-3 text-sm text-gray-secondary transition-colors hover:border-claude-orange/60 hover:text-charcoal"
            aria-label="Search"
          >
            <svg width="15" height="15" viewBox="0 0 18 18" fill="none">
              <circle
                cx="7.5"
                cy="7.5"
                r="5"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <path
                d="M11.5 11.5L16 16"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            <span className="hidden sm:inline">Search</span>
            <span className="kbd hidden sm:inline">⌘K</span>
          </button>
          <button
            onClick={toggle}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-gray-secondary transition-colors hover:bg-cream-dark hover:text-charcoal"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle
                  cx="9"
                  cy="9"
                  r="3.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M9 2v2M9 14v2M2 9h2M14 9h2M4.2 4.2l1.4 1.4M12.4 12.4l1.4 1.4M13.8 4.2l-1.4 1.4M5.6 12.4l-1.4 1.4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path
                  d="M15.1 10.4A6.5 6.5 0 017.6 2.9a7 7 0 107.5 7.5z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      <nav
        aria-label="Main"
        className="flex gap-1 overflow-x-auto px-3 pb-2 md:hidden [scrollbar-width:none]"
      >
        {NAV.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm transition-colors ${
              isActive(href)
                ? "bg-cream-dark font-medium text-charcoal"
                : "text-gray-secondary"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
    {/* Outside the header: its backdrop-filter would trap a fixed overlay. */}
    {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </>
  );
}
