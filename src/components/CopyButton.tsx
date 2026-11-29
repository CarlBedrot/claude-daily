"use client";

import { useState } from "react";

type CopyButtonProps = {
  text: string;
  label?: string;
  className?: string;
};

export function CopyButton({ text, label, className = "" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked (insecure context or denied permission).
    }
  };

  return (
    <button
      onClick={copy}
      aria-label={label ?? `Copy ${text}`}
      title="Copy"
      className={`inline-flex h-7 shrink-0 cursor-pointer items-center justify-center rounded-md px-1.5 text-gray-secondary transition-colors hover:bg-cream-dark hover:text-charcoal ${className}`}
    >
      {copied ? (
        <span className="font-mono text-[11px] text-ok">Copied</span>
      ) : (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <rect
            x="5.5"
            y="5.5"
            width="8"
            height="8"
            rx="1.8"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M10.5 3.5v-.2A1.3 1.3 0 009.2 2H3.8a1.3 1.3 0 00-1.3 1.3v5.4A1.3 1.3 0 003.8 10h.2"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  );
}
