# Claude Daily

A one-stop hub for Claude Code. Two halves:

- **Daily briefing**: fetches news from multiple sources and outputs JSON data files. Two modes (`NEWS_MODE`): `feed` (default in CI, free) builds it from source headlines with no model calls; `ai` summarizes with Claude and needs Anthropic API credits.
- **Reference** (hand-curated): a guide to Claude Code concepts, commands and shortcuts, the current models, and official links, stored in `data/reference/`.

A Next.js frontend serves both.

## Quick Start

```bash
npm install
npm run dev          # Local dev server at localhost:3000
npm run generate     # Run the full generation pipeline (needs API keys)
npm run fetch-raw    # Fetch sources only, write to data/raw-latest.json
npm run check-links  # Verify every URL in data/reference/ still resolves
```

## Tech Stack

- **Next.js 16** (App Router) with React 19 and TypeScript (strict mode)
- **Tailwind CSS v4** via `@tailwindcss/postcss` -- import with `@import "tailwindcss"` in CSS, not `@tailwind` directives
- **Anthropic SDK** (`@anthropic-ai/sdk`) for summarization -- uses `claude-sonnet-5`
- **Vercel Blob** (`@vercel/blob`) for audio file storage
- **ElevenLabs** for text-to-speech audio generation
- **tsx** for running TypeScript scripts directly

## Architecture

```
scripts/          Generation pipeline (runs via GitHub Action or locally)
  generate.ts       Main entry: fetch -> filter -> summarize (ai) or build-feed (feed) -> audio -> write JSON
  build-feed.ts     Feed mode: ranks raw items into tabs, merges changelog versions into one story
  summarize.ts      Claude API call for news categorization + summarization
  summarize-tips.ts Claude API call for extracting actionable tips
  generate-audio.ts Claude script generation + ElevenLabs TTS
  filter.ts         Time window (72h), dedup, recent-day exclusion
  fetch-raw.ts      Debug script: fetch sources, dump to raw-latest.json
  check-links.ts    Checks every URL in data/reference/*.json
  sources/          Individual source fetchers
    fetch-all.ts      Orchestrator -- runs all fetchers in parallel
    anthropic-blog.ts Anthropic blog RSS
    anthropic-docs.ts Anthropic docs pages
    claude-code-changelog.ts  Claude Code changelog
    reddit.ts         Reddit r/ClaudeAI (OAuth + public fallback)
    reddit-auth.ts    Reddit OAuth token management
    hackernews.ts     HN Algolia search API
    twitter.ts        Twitter/X API
    tip-registry.ts   Multi-subreddit tip search (r/ClaudeAI, r/LocalLLaMA, r/cursor, r/CodingWithAI)
    types.ts          RawItem type definition

src/
  app/
    page.tsx          Hub home: latest briefing, tip of the day, models, guide entry points
    news/page.tsx     Daily briefing (`?date=YYYY-MM-DD`), renders BriefingView
    guide/page.tsx    Claude Code concepts, commands, shortcuts, CLI (GuideView)
    models/page.tsx   Current models, aliases, effort levels
    tips/page.tsx     Full tip archive with filters (TipsView)
    links/page.tsx    Official links directory
    layout.tsx        Root layout: fonts, dark mode script, SiteHeader/SiteFooter, PWA meta
    globals.css       Tailwind + custom theme (light/dark CSS variables)
    api/
      audio/route.ts  On-demand per-story TTS via ElevenLabs, cached in Vercel Blob
      rss/route.ts    RSS feed of current briefing
      search/route.ts Search across reference data, tips, and all historical briefings
  components/
    SiteHeader.tsx    Global nav, theme toggle, owns the search overlay (Cmd/Ctrl+K)
    SiteFooter.tsx    Disclaimer and footer links
    PageHeader.tsx    Kicker/title/lede block with the "checked on" note
    SearchOverlay.tsx Command-palette search: reference + tips + news, keyboard navigable
    SearchTrigger.tsx Home page search box; dispatches `open-search` to SiteHeader
    CopyButton.tsx    Copy-to-clipboard button for commands and model IDs
    BriefingView.tsx  News client component: date nav, section tabs, keyboard shortcuts, reading state
    GuideView.tsx     Filterable guide (reads `?q=` so search can deep-link a command)
    TipsView.tsx      Tip archive with text and difficulty filters
    StoryCard.tsx     Expandable news story with sources, key points, impact
    TipCard.tsx       Expandable tip with actionable steps, difficulty, time estimate
    AudioPlayer.tsx   Daily audio briefing player
    DigestBanner.tsx  Daily digest/lead story card
    CatchUpBanner.tsx Missed days notification
    SourceList.tsx    Source pill badges
    SourceItem.tsx    Individual source link with favicon
    FootnoteText.tsx  Inline [N] footnote reference rendering
    StoryAudioButton.tsx Per-story audio generation button
  lib/
    data.ts           Data access layer -- reads JSON files from data/ directory
    reference.ts      Reads data/reference/*.json; searchHub() over reference + tips
    format.ts         timeAgo(), extractDomain(), faviconUrl(), stripStoryRefs() utilities
    reading-state.ts  localStorage-based read/unread tracking
  types/
    daily.ts          Core type definitions: DailyBriefing, Story, Source, Tab, TabKey
    reference.ts      Guide, ModelsData, LinksData, HubResult

data/               JSON data files (committed to repo, this IS the database)
  YYYY-MM-DD.json   Daily briefings
  tips.json         Cumulative tip archive
  reference/        Hand-curated reference data (NOT touched by the pipeline)
    guide.json        Concepts, commands, shortcuts, CLI, permission modes, install
    models.json       Current models, earlier models, aliases, effort levels
    links.json        Official links, grouped
  raw-latest.json   Debug: last raw fetch output
  sample.json       Fallback data
```

## Data Model

The central type is `DailyBriefing` in `src/types/daily.ts`. Daily JSON files in `data/` contain:
- `date`, `generated_at`, optional `audio_url`
- `digest`: `{ lead, themes, summary }` -- the day's editorial summary
- `tabs`: `{ claude_ai, claude_code, community, tips }` -- each with label + stories array

Stories have: `id`, `headline`, `summary`, optional `key_points`, `sources` (with `[N]` inline references), optional `perspectives`, `impact`, `author`, `actionable_steps`, `difficulty`, `estimated_minutes`.

There is no database. JSON files committed to the repo are the data layer.

### Reference data

`data/reference/*.json` is written by hand from Anthropic's docs, not generated. Each file has a `verified_at` date that the UI shows to readers. When editing:

- Take facts from the official docs (`https://code.claude.com/docs/llms.txt` indexes Claude Code; `https://platform.claude.com/docs/en/about-claude/models/overview.md` has models and prices). Do not write model names, prices, commands, or flags from memory.
- Run `npm run check-links`, then bump `verified_at` only for the file you actually re-verified.
- Types are in `src/types/reference.ts`. Adding a concept, command, model, or link is a data-only change; pages and search pick it up.

## Environment Variables

Generation mode:
- `NEWS_MODE` -- `feed` or `ai`. Set to `feed` in the workflow. If unset, `ai` when `ANTHROPIC_API_KEY` exists, else `feed`.

Required for generation (set in GitHub Actions secrets):
- `ANTHROPIC_API_KEY` -- Claude API for summarization (ai mode only; tips extraction and audio also need it)
- `REDDIT_CLIENT_ID` / `REDDIT_CLIENT_SECRET` -- Reddit OAuth
- `TWITTER_BEARER_TOKEN` -- Twitter/X API

Optional:
- `ELEVENLABS_API_KEY` / `ELEVENLABS_VOICE_ID` -- Audio generation (skipped gracefully if absent)
- `BLOB_READ_WRITE_TOKEN` -- Vercel Blob storage for audio files
- `SITE_URL` -- Defaults to `https://claude-daily-one.vercel.app`

For Vercel deployment:
- `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID`

No `.env.example` exists. All env vars are documented in `.github/workflows/generate.yml`.

## Deployment

- **Hosting:** Vercel. There is no Vercel git integration. `.github/workflows/deploy.yml` deploys on every push to main (and on manual dispatch)
- **Daily briefing:** written by a Claude Code scheduled task (cloud session on the owner's subscription) that researches the day's news, writes `data/YYYY-MM-DD.json`, and merges it to main via a PR. `generate.yml` is the older API-based generator; it is disabled
- **CI:** GitHub Actions workflow (`.github/workflows/generate.yml`)
  - Runs daily at 07:00 UTC via cron + manual `workflow_dispatch`
  - Fetches sources, generates briefing, commits `data/` to main, deploys to Vercel
  - Bot commits as "Claude Daily Bot" with format `data: daily briefing YYYY-MM-DD`
- **ISR:** Page uses `revalidate = 3600` (1 hour cache)

## Conventions

- **TypeScript strict mode** enabled
- **Path aliases:** `@/*` maps to `./src/*`
- **Component pattern:** Server component (`page.tsx`) fetches data, passes to `"use client"` components only where interaction needs it
- **Styling:** Tailwind utility classes with custom theme colors defined as CSS variables in `globals.css`. Color names: `cream` (page), `cream-dark`, `surface` (cards), `line` (borders), `claude-orange`, `charcoal` (text), `gray-secondary`, `ok`, `warn`. Shared component classes in `globals.css`: `.card`, `.kicker`, `.code-chip`, `.kbd`
- **Layout:** `max-w-6xl` for hub pages, `max-w-3xl` for reading pages (news, tips)
- **Dark mode:** CSS class-based (`.dark` on `<html>`), toggled via localStorage, theme vars swap in `globals.css`
- **Type definitions:** Use `type` keyword (not `interface`). Types live in `src/types/`
- **No ESLint or Prettier config** -- relies on default Next.js behavior
- **No test framework** -- no tests exist in this project
- **Fonts:** via `next/font/google`: Source Serif 4 for headings (`font-serif`), Geist for UI text (`font-sans`, the body default), Geist Mono for commands, IDs and kickers (`font-mono`)

## Key Patterns

- **Inline source references:** Stories use `[N]` notation in text fields referencing the story's `sources` array (1-indexed). `FootnoteText` component renders these as clickable links.
- **Reading state:** `localStorage`-based tracking in `src/lib/reading-state.ts`. Tracks last visit date, read story IDs per date, and calculates unread counts.
- **Tip lifecycle:** New tips are extracted from news items via Claude, appended to `data/tips.json` archive. Daily briefings select 5 tips (new ones first, then random from archive, avoiding repeats within 7 days).
- **Deduplication:** `filter.ts` excludes URLs already used in the past 3 days of briefings. Tip registry deduplicates against a 30-day window.
- **Keyboard navigation:** Cmd/Ctrl+K opens search everywhere. On `/news`: arrow left/right for date navigation, 1-3 for section switching.
- **Tips live at `/tips`:** the pipeline still writes a `tips` tab into each daily file (the home page uses its first entry as tip of the day), but `/news` only shows the three news sections.
- **Legacy URLs:** `/?date=YYYY-MM-DD` redirects to `/news?date=...`.
- **Version-release fatigue:** in both modes, all changelog versions become at most one story a day, headlined by what was added; fix-only releases produce none. In ai mode the prompt also ranks actionable stories first.
- **Feed mode:** `kind: "feed"` on the briefing. No digest, summaries are source snippets (often empty), tips come only from the archive, no audio. `/news` labels it.
- **Error handling in generation:** Source fetch failures are non-fatal (individual sources skip gracefully). Audio generation failure is non-fatal. Zero items produces a placeholder briefing.

## Common Tasks

**Add a new source:** Create a fetcher in `scripts/sources/` returning `RawItem[]`, add it to `scripts/sources/fetch-all.ts`, add any new env vars to the GitHub Actions workflow.

**Modify the summarization prompt:** Edit the `SYSTEM_PROMPT` in `scripts/summarize.ts`. The prompt defines tab categorization rules, story structure, and the digest format.

**Add a new news section:** Update `TabKey` and `NEWS_TAB_KEYS` in `src/types/daily.ts`, update `TABS` in `BriefingView.tsx` (the keyboard shortcut follows the array order), update the summarization prompt.

**Add a top-level page:** Create `src/app/<name>/page.tsx`, add it to `NAV` in `SiteHeader.tsx`.

**Update models or commands after a release:** Edit `data/reference/models.json` or `guide.json` from the official docs, run `npm run check-links`, bump `verified_at`.

**Change the generation schedule:** Edit the cron expression in `.github/workflows/generate.yml`.
