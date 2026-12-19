# CIP — Concept Intelligence Platform

CIP is a DSA diagnostic tool for interview preparation. You explain a concept in your own words; CIP analyzes the explanation and produces an **Understanding Profile** showing what you know, what is weak, what is missing, and — its headline signal — what you are **confidently wrong about** (misconceptions).

## How a session works

1. **Explain it your way** — free-text explanation of a concept, no multiple choice.
2. **Answer follow-up probes** — targeted questions about what you left out or glossed over.
3. **Solve a challenge task** — a short problem that only works if the concept is actually understood.

Scoring is done by deterministic code; AI is used for extraction, probing and misconception detection.

Each concept is classified as one of four states: **Misconception**, **Missing**, **Weak**, **Known**.

## Features

- Diagnostic sessions across **13 topics / 110 concepts**, each with prerequisites, common misconceptions and practice problems
- **Mock Interview Mode** with company-tagged questions, hint ladders and scoring rubrics
- **Prerequisite graphs** per topic
- **Misconception leaderboard** (`/insights`) — anonymized, aggregate stats across all learners
- Shareable results with auto-generated social cards (`/share/[sessionId]`)
- Command palette (⌘K), dark/light themes

Counts above are the seeded content; the landing page reads live totals from the API.

## Tech stack

| Layer | Tech |
|---|---|
| Web | Next.js 14 (App Router), React 18, Tailwind CSS, framer-motion |
| API | FastAPI, asyncpg |
| Database / Auth | Supabase (PostgreSQL + auth) |
| AI | Google Gemini (`gemini-3.6-flash`) |
| Monorepo | pnpm workspaces + Turborepo |
| Hosting | Vercel (web), Render (API) |

## Repository structure

```
apps/web                Next.js frontend
apps/web/components/landing   Landing-page building blocks (Reveal, CountUp, Marquee, MagneticButton, LandingPage)
apps/api                FastAPI backend
database/migrations     Ordered SQL migrations (001 → 067)
packages/shared         Shared TypeScript types and constants
docs/                   Architecture, API, database, AI pipeline, deployment
scripts/                check-env.sh, run-migrations.sh, seed-concepts.sh
```

## Getting started

```bash
cp .env.example .env        # fill in the values below
pnpm install
pnpm dev:web                # frontend
pnpm dev:api                # backend (uvicorn, reload)
```

Required environment variables (note: `.env.example` is stale and still lists `XAI_API_KEY`; the backend reads `GEMINI_API_KEY`):
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_JWT_SECRET`, `DATABASE_URL`, `GEMINI_API_KEY`, `NEXT_PUBLIC_API_URL`, `ALLOWED_ORIGINS`, `ENVIRONMENT`.

Database: run migrations in order with `bash scripts/run-migrations.sh` (needs `psql` and `DATABASE_URL`). The script runs every file in `database/migrations/`, so only use it on a fresh database; for an existing one, run only the new files.

Docker (API only): `docker-compose up` (see `docker-compose.yml`).

## Public endpoints

No auth required, aggregate data only (never answers, quotes or user identifiers):

- `GET /api/v1/insights/misconceptions?limit=20` — leaderboard (`limit` 1–100). Counts each learner once per concept, only from `complete` sessions, and only concepts with at least 20 distinct learners.
- `GET /api/v1/insights/misconceptions/{concept_id}` — single-concept stat (same sample threshold).
- `GET /api/v1/insights/catalog` — totals for topics, concepts, interview questions, companies (used by the landing page).

## Design system

Brand palette follows the 60-30-10 rule:

| Share | Token | Value | Use |
|---|---|---|---|
| 60% Ink | `--bg` | `#0A0A12` | page background |
| 30% Indigo | `--surface`, `--surface-2`, `--border` | `#14162E`, `#1D2042`, `#2A2D55` | cards, bands, borders |
| 10% Signal | `--accent` | `#C6F432` | CTAs, key numbers, one emphasized word per headline, focus |

Rules:

- Text on the accent uses `text-on-accent` (never `text-white`).
- The four state colors (known `#1DB887`, weak `#E8A838`, missing `#E85555`, misconception `#C44FD4`) are semantic only and never used on buttons.
- The landing page is pinned to the dark brand theme (`data-theme="dark"`); the light theme uses accent `#3B3FD9`.
- Landing animations use transform/opacity only and respect `prefers-reduced-motion`.
- Fonts (Space Grotesk, Inter, JetBrains Mono) load via `<link>` in `app/layout.tsx`; `next/font/google` crashes on Next 14.1.0.

## Routing note

`/` (landing) and `/auth` are public. A logged-in user visiting `/auth` is redirected to `/dashboard`; `/` is viewable by everyone.

## Documentation

See `docs/` for architecture, API, database, AI pipeline and deployment details.
