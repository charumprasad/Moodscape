# MoodScape

An AI-powered journaling app. Write a journal entry, and Claude extracts its emotional themes, assigns a color palette, and generates a reflection prompt. Over time the app surfaces patterns and grows a visual "Emotion Garden" from your entries.

## Stack
- Next.js (App Router) — frontend + API routes in one project
- Tailwind CSS
- Claude API (`claude-sonnet-5`), called only from server-side API routes
- SQLite via `better-sqlite3` (single local user, no auth)

## Setup

Requires Node.js ≥ 18.17 (Node 20+ recommended).

```bash
npm install
cp .env.local.example .env.local   # then add your Anthropic API key
npm run dev
```

Open http://localhost:3000.

Set `ANTHROPIC_API_KEY` in `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...
```

## Features
- **Journal** (`/`) — write an entry; Claude returns primary/secondary emotion, energy, tone, themes, and a reflection prompt. A color palette is assigned from the primary emotion. A "compare to before" note appears once 3+ entries exist.
- **Timeline** (`/timeline`) — all entries newest-first as color swatches; click to expand the original text, emotions, themes, and prompt.
- **Garden** (`/garden`) — a grid of plant icons (one per entry, chronological), colored by each entry's palette.
- **Weekly Reflection** (`/weekly`) — on-demand summary of recurring themes and tone shifts across the past week's entries (needs 5+ entries).

## Data

Entries are stored in `data/moodscape.db` (gitignored). Delete that file to start fresh.

## Guardrails

Every Claude call is constrained to reflect the user's own language back — never diagnosing, speculating about causes, or making claims about mental health. Pattern features (nudge, weekly summary) describe only what is literally present across entries.
