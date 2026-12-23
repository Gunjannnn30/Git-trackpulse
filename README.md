# TrackPulse: Long-Term GitHub Analytics & Audience Diffing Platform

**Local-first GitHub telemetry platform engineered to retain repository traffic beyond 14 days, detect followers, unfollowers, and handle renames by immutable numeric user ID, score repository health, and export developer archetype cards — with zero mandatory signup or external database.**

[![Live App](https://img.shields.io/badge/Live_App-git--trackpulse.vercel.app-10b981?style=flat&logo=vercel&logoColor=white)](https://git-trackpulse.vercel.app)
[![Live Demo](https://img.shields.io/badge/Live_Demo-120--day_workspace-06b6d4?style=flat&logo=github&logoColor=white)](https://git-trackpulse.vercel.app/demo)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?style=flat&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-149eca?style=flat&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-16a34a?style=flat)](LICENSE)

---

## Table of Contents

- [Product Demonstration](#product-demonstration)
- [About This Project](#about-this-project)
- [Core Technical Concepts](#core-technical-concepts)
- [System Architecture](#system-architecture)
- [Deep-Dive: Engineering Modules](#deep-dive-engineering-modules)
- [Comparison & Architecture Benchmarks](#comparison--architecture-benchmarks)
- [User Interface Walkthrough](#user-interface-walkthrough)
- [Installation & Quick Start](#installation--quick-start)
- [REST API Reference](#rest-api-reference)
- [Build & Live Verification](#build--live-verification)
- [Repository File Structure](#repository-file-structure)
- [Security & Privacy](#security--privacy)
- [License](#license)

---

## Product Demonstration

All screenshots below were captured directly from the live production deployment at **[https://git-trackpulse.vercel.app](https://git-trackpulse.vercel.app)** (`1440×900 @2x`).

### 1. Landing Page & Instant Profile Launcher

<img width="1440" alt="TrackPulse Landing Page" src="docs/assets/01-landing.png" />

*Figure 1: Live landing page featuring a direct GitHub username analyzer, telemetry retention preview card, zero-signup local-first notice, and one-click access to the 120-day interactive demo.*

### 2. Overview Telemetry Dashboard

<img width="1440" alt="TrackPulse Overview Dashboard" src="docs/assets/02-dashboard-overview.png" />

*Figure 2: Primary analytics workspace displaying global time-range controls (`7D`, `30D`, `90D`, `ALL`), period-over-period delta KPI cards, aggregated views/clones area charts, cumulative star trajectory, language portfolio ring, and recent audience diff events.*

### 3. Audience & Rename-Safe Snapshot Diffing

<img width="1440" alt="TrackPulse Audience and Snapshot Diffing" src="docs/assets/03-audience-diffing.png" />

*Figure 3: Event history and segmentation view (`Followers`, `Following`, `Mutuals`, `Fans`, `Not Following Back`, `Renamed IDs`). Notice `@kieran_codes → @dev-kieran` matched via immutable numeric user ID (`UID 10102`) rather than being falsely logged as an unfollow + follow pair.*

### 4. Repositories Explorer & Health Scoring

<img width="1440" alt="TrackPulse Repositories Explorer" src="docs/assets/04-repositories.png" />

*Figure 4: Searchable, filterable, and sortable repository directory with automated upkeep health grades (`A–D`, `0–100`), topic pills, license metadata, push freshness, and star/fork/issue counts.*

### 5. Single Repository Deep Dive

<img width="1440" alt="TrackPulse Repository Deep Dive" src="docs/assets/05-repo-detail.png" />

*Figure 5: Per-repository telemetry view presenting long-term retained views and clones, cumulative star growth curve, top referrers, popular pages, language breakdown, releases, and an actionable upkeep checklist.*

### 6. Contributions Heatmap & Shipping Rhythm

<img width="1440" alt="TrackPulse Contributions Heatmap and Weekly Cadence" src="docs/assets/06-contributions.png" />

*Figure 6: Interactive 52-week contribution heatmap with keyboard/hover cell inspection, annual totals, current/longest streak tracking, active day counts, and weekday cadence distribution.*

### 7. Needs Attention Queue & Upkeep Checklist

<img width="1440" alt="TrackPulse Needs Attention Queue" src="docs/assets/07-attention.png" />

*Figure 7: Unified triage inbox aggregating open issues and pull requests across active repositories with staleness badges, comment counters, labels, and prioritized repository health quick wins.*

### 8. Developer Pulse Card & PNG Export

<img width="1440" alt="TrackPulse Developer Pulse Card" src="docs/assets/08-pulse-card.png" />

*Figure 8: Synthesized developer archetype card rendered client-side via HTML5 Canvas (`1200×630`) with Impact, Consistency, Audience, Craft & Hygiene, and Stack Breadth scores — downloadable as a ready-to-share PNG.*

---

## About This Project

### The Problem: Why Default GitHub Analytics Fall Short

GitHub provides great code hosting, but its built-in analytics are intentionally ephemeral. For open-source maintainers, indie builders, and engineering teams tracking growth over months, four key gaps appear:

1. **14-Day Traffic Expiration**: GitHub's repository traffic API (`views`, `clones`, `referrers`, `popular/paths`) retains only a rolling **14-day window**. Once a day scrolls past two weeks, the metric is permanently erased.
2. **Zero Audience Event History**: GitHub exposes current follower and following lists, but keeps **no timestamped log** of who followed you, who unfollowed you, or when the change occurred.
3. **False Churn on Account Renames**: Naive scripts that diff follower lists by username string misclassify a renamed account (`@old_handle → @new_handle`) as both an *unfollow* and a *new follow*, distorting churn metrics.
4. **Fragmented Maintenance Signals**: Checking repository hygiene (missing license, stale push date, missing topics/live URL) and triaging open issues/PRs requires clicking through every repository individually.

**TrackPulse** resolves these gaps with a local-first, zero-signup architecture that works immediately out of the box:

| Default GitHub / Naive Script | Analytics Failure Mode | How TrackPulse Resolves It |
| :--- | :--- | :--- |
| **14-Day Rolling Traffic** | Historical spikes and long-term growth vanish after two weeks. | **Indefinite Traffic Merge Engine**: Deduplicates and merges each daily `{views, uniqueViews, clones, uniqueClones}` point across syncs using `Math.max` per ISO date key. |
| **Username-Based List Diffing** | Handle renames trigger fake unfollow + new-follow events. | **Immutable Numeric-ID Matching**: Indexes followers and following by GitHub's permanent numeric `id`, cleanly flagging handle changes as `ID Renamed` events. |
| **No Triage Aggregation** | Open issues, PRs, and hygiene defects are scattered across repos. | **Unified Health Scorer & Attention Queue**: Grades every repo (`0–100`) across 6 weighted checks and centralizes open issues/PRs with age indicators. |
| **Heavy Auth & DB Onboarding** | Visitors hit a signup wall before seeing anything useful. | **Instant Demo + Local-First Storage**: Launches directly into a 120-day interactive workspace, syncs any live public username on demand, and persists archives locally with JSON backup/restore. |
| **Server-Side Token Storage** | Storing third-party GitHub PATs on a remote DB adds breach risk. | **Browser-Only Token Handling**: Optional PATs reside exclusively in client `localStorage` and are forwarded per-request via `x-github-token` header — never logged or stored server-side. |

---

## Core Technical Concepts

```text
+----------------------------------------------------------------------------------+
|                           THE SNAPSHOT ARCHIVE ANALOGY                           |
|                                                                                  |
|  Default GitHub API     =  A WHITEBOARD ERASED EVERY 14 DAYS                     |
|  You can see who stands in the room right now and the last two weeks of notes.   |
|  Yesterday's traffic spike or last month's unfollow is wiped clean forever.      |
|                                                                                  |
|  TrackPulse             =  A VERSIONED LEDGER OF TIMELINE SNAPSHOTS              |
|  Every sync appends a timestamped capture indexed by immutable numeric user ID.  |
|  Diffs between captures reveal exact follows, unfollows, renames, and star       |
|  deltas — while daily traffic curves merge forward permanently.                  |
+----------------------------------------------------------------------------------+
```

- **Snapshot Diffing**: Comparing two point-in-time captures (`Snapshot[t-1]` vs. `Snapshot[t]`) to derive structured, timestamped change events rather than relying solely on current totals.
- **Immutable Numeric-ID Indexing**: Every GitHub account carries a permanent numeric `user.id` independent of its mutable `login` handle. Keying `Map<number, GitHubIdentity>` eliminates false churn during account renames.
- **Idempotent Daily Traffic Merging**: Re-fetching overlapping 14-day windows from GitHub never double-counts or overwrites higher finalized counts. Daily buckets merge deterministically by `YYYY-MM-DD` key using `Math.max`.
- **Weighted Repository Hygiene Scoring**: A deterministic 100-point rubric evaluating discoverability, licensing, live links, maintenance freshness, and issue backlog into grades `A`–`D`.
- **Graceful Multi-Source Contributions Fallback**: Pulls contribution calendars via GitHub GraphQL (when authenticated), falls back to the public contributions endpoint, and degrades cleanly to recent public events if external APIs are unavailable.
- **Local-First Persistence & Portability**: All synced history is stored in browser `localStorage` (up to 60 snapshots per tracked handle) with automatic quota compaction and full JSON export/import.

---

## System Architecture

### 1. End-to-End Telemetry Pipeline

```mermaid
flowchart TD
    classDef input fill:#1e293b,stroke:#38bdf8,stroke-width:2px,color:#f8fafc;
    classDef process fill:#131b2e,stroke:#10b981,stroke-width:2px,color:#f8fafc;
    classDef api fill:#0f172a,stroke:#06b6d4,stroke-width:2px,color:#f8fafc;
    classDef storage fill:#064e3b,stroke:#10b981,stroke-width:2px,color:#f8fafc;
    classDef output fill:#312e81,stroke:#a78bfa,stroke-width:2px,color:#f8fafc;

    User([User Browser / Next.js 15 UI]):::input --> SyncTrigger[Sync Username or Load Demo]:::process
    SyncTrigger -->|Optional x-github-token header| RouteSync["GET /api/github/sync"]:::api
    SyncTrigger -->|Repo deep dive| RouteRepo["GET /api/github/repo"]:::api

    RouteSync --> ZodCheck[Zod Input Validation]:::process
    ZodCheck --> GHRest["GitHub REST API v2022-11-28"]:::api
    ZodCheck --> GHToken{Token Provided?}:::process
    GHToken -->|Yes| GHGql["GitHub GraphQL + Traffic API"]:::api
    GHToken -->|No| PubContrib["Public Contributions Fallback"]:::api

    GHRest --> SnapshotBuild[Assemble ProfileSnapshot JSON]:::process
    GHGql --> SnapshotBuild
    PubContrib --> SnapshotBuild

    SnapshotBuild --> DiffEngine["Numeric-ID Diff Engine<br/>(followed / unfollowed / renamed / star_delta)"]:::process
    SnapshotBuild --> MergeEngine["Daily Traffic & Star Merge<br/>(deduplicated beyond 14 days)"]:::process

    DiffEngine --> LocalStore[(localStorage Workspace Archive<br/>+ JSON Backup/Restore)]:::storage
    MergeEngine --> LocalStore

    LocalStore --> DashUI["Recharts Visualizations +<br/>Heatmap + Health Scores + Canvas Card"]:::output
```

### 2. Snapshot Diffing Lifecycle

```mermaid
sequenceDiagram
    actor U as User
    participant P as TrackPulseProvider
    participant S as localStorage
    participant A as /api/github/sync
    participant G as GitHub API

    U->>P: Enter username & click Sync
    P->>A: GET /api/github/sync?username=login (+ optional x-github-token)
    A->>G: Fetch profile, repos, paginated followers/following, issues, contributions
    opt PAT present
        A->>G: Fetch /traffic/views, /clones, /referrers, /popular/paths
    end
    A-->>P: Return normalized ProfileSnapshot
    P->>S: Load previous snapshot (if any)
    P->>P: diffSnapshots(previous, current) keyed by numeric user.id
    P->>P: mergeTrafficHistory(previous.traffic, current.traffic)
    P->>S: Persist updated workspace & recompute segments
    P-->>U: Update Overview, Audience, Repos, Heatmap & Pulse Card
```

---

## Deep-Dive: Engineering Modules

### 1. Rename-Safe Snapshot Diff Engine (`src/lib/snapshot-engine.ts`)
- Builds `Map<number, GitHubIdentity>` tables for `previous.followers` and `current.followers` (plus `following`).
- **New ID in current**: emits `followed` (or `started_following`).
- **ID in both, different `login`**: emits `renamed` with `previousLogin`, `login`, and `userId`.
- **ID missing from current**: emits `unfollowed` (or `stopped_following`).
- **Repository star delta**: compares `stargazers_count` by immutable numeric `repo.id` to record positive or negative `star_delta` events.
- **Audience Segmentation**: computes `mutuals`, `fans` (follow you, you don't follow back), `notFollowingBack` (you follow, they don't follow back), and `renamedEvents` in real time.

### 2. Long-Term Traffic Archiving (`mergeTrafficHistory`)
- Merges incoming 14-day GitHub traffic windows with stored history indexed by `YYYY-MM-DD`.
- Uses `Math.max(existing, incoming)` on `views`, `uniqueViews`, `clones`, and `uniqueClones` so overlapping syncs are idempotent and partial intra-day captures never regress finalized counts.
- Preserves latest non-empty `referrers` and `popularPaths` snapshots.

### 3. Repository Upkeep Health Scorer (`src/lib/health.ts`)
Every repository is graded out of `100` using six deterministic checks:

| Check | Weight | Pass Criteria |
| :--- | :--- | :--- |
| **Description** | `18` | Present and ≥ 12 characters |
| **License** | `18` | Recognized SPDX or license name attached |
| **Topics** | `16` | At least 2 discovery topics configured |
| **Live URL** | `14` | Non-empty homepage / deployment URL |
| **Recent Activity** | `22` | Pushed within the last 90 days |
| **Issue Hygiene** | `12` | Open issues count ≤ 15 |

Grades map as: **`A`** (`86–100`), **`B`** (`68–85`), **`C`** (`48–67`), **`D`** (`0–47`).

### 4. Server Proxy API Routes (`src/app/api/github/*`)
- **`/api/github/sync`**: Validates usernames via **Zod** (`/^[a-zA-Z0-9-]+$/`, max 39 chars), fetches paginated followers/following (up to 300 each per sync), repositories, public events, open issues/PRs across top active repos, contribution calendars (GraphQL → public API → events fallback), and traffic when a PAT is supplied.
- **`/api/github/repo`**: Validates `owner` & `repo`, retrieves language byte breakdown, latest 8 releases, open issues/PRs, and timestamped stargazers (`application/vnd.github.star+json`) to build a real cumulative star growth curve.

### 5. Developer Archetype & Canvas Card Engine (`src/lib/archetype.ts`, `src/components/pulse/share-card-canvas.tsx`)
- Computes 5 normalized scores (`0–100`): **Impact** (log-scaled stars), **Consistency** (longest streak + active days), **Audience** (log-scaled followers + forks), **Craft & Hygiene** (mean repo health score), and **Stack Breadth** (unique languages).
- Assigns an archetype (*Open-Source Catalyst*, *Momentum Architect*, *Systems Polyglot*, *Repository Steward*, or *Precision Builder*) and tier rank (`Tier S` through `Tier IV`).
- Renders a `1200×630` PNG card locally with HTML5 Canvas — zero external image generation service needed.

### 6. Storage & Backup Manager (`src/lib/storage.ts`)
- Persists workspaces under `trackpulse:ws:<username>` (capped at 60 snapshots per account with graceful compaction under tight browser storage quotas).
- Provides one-click **Export JSON Backup** and validated **Import JSON Backup** in Settings.

---

## Comparison & Architecture Benchmarks

| Dimension | Default GitHub UI | Traditional Multi-Service Stack (FastAPI + DB + Auth + Lambda) | **TrackPulse (This Project)** |
| :--- | :--- | :--- | :--- |
| **Traffic Retention** | 14 days rolling | Indefinite (DB required) | **Indefinite (merged local archive + JSON export)** |
| **Follower / Unfollower Log** | None | Stored in DB | **Numeric-ID snapshot diffing** |
| **Rename Detection** | N/A | Requires custom ID diffing | **Built-in (`UID` keyed)** |
| **Setup & Onboarding** | Built-in | MongoDB + Firebase + OAuth + Cloud infra | **Zero setup — works immediately on Vercel** |
| **Auth Required to Try** | Yes (for traffic) | Usually yes (or separate demo) | **No — instant 120-day live demo + live public sync** |
| **PAT Security Model** | N/A | Encrypted at rest in remote DB | **Browser-only (`localStorage`), never stored on server** |
| **Hosting Cost** | Free | DB + compute + cron tiers | **\$0 on Vercel Hobby tier** |

---

## User Interface Walkthrough

| Route | View | Key Capabilities |
| :--- | :--- | :--- |
| **`/`** | Landing Page | Instant GitHub username analyzer, telemetry mockup, feature grid, architecture summary, live demo button. |
| **`/demo`** | Demo Launcher | Resets to the deterministic 120-day sample workspace and navigates directly to `/dashboard`. |
| **`/dashboard`** | Overview | Global `7D`/`30D`/`90D`/`ALL` range selector, KPI delta cards, traffic & clones area chart, star trajectory, language donut, recent events feed, top repos table. |
| **`/dashboard/audience`** | Audience & Diffs | Tabs for Event History, Followers, Following, Mutuals, Fans, Not Following Back, Renamed IDs; handle/UID filter; slide-over Snapshot Timeline drawer. |
| **`/dashboard/repositories`** | Repositories Explorer | Live search, language filter, sort by stars/forks/health/updated, grade badges (`A–D`), topic tags. |
| **`/dashboard/repositories/[name]`** | Repository Deep Dive | Retained views/clones chart, timestamped star curve, top referrers, popular pages, language breakdown, releases list, 6-point upkeep checklist. |
| **`/dashboard/contributions`** | Contributions | Annual total, current & longest streaks, active days, interactive 52-week heatmap with keyboard/hover tooltips, weekday cadence bar chart. |
| **`/dashboard/attention`** | Needs Attention | Open issues & PRs inbox filterable by type, staleness badges (`10d+`), comment counts, labels, prioritized upkeep checklist. |
| **`/dashboard/pulse`** | Pulse Card | Archetype tier badge, 5 normalized metric bars, `1200×630` HTML5 Canvas renderer, one-click PNG download. |
| **`/dashboard/settings`** | Settings | Optional PAT management with rate-limit readout, tracked accounts switcher/delete, portable JSON backup export & restore. |

Additionally, the application shell supports a responsive **dark/light theme toggle**, **Escape-dismissible mobile navigation drawer & timeline drawer**, and semantic accessible data tables (`role="region"`, `tabindex="0"`, `aria-current="page"`).

---

## Installation & Quick Start

### Prerequisites
- **Node.js 20+** ([nodejs.org](https://nodejs.org/))
- **npm 10+** (bundled with Node.js)
- **Git**

### 1. Clone & Install

```bash
git clone https://github.com/Gunjannnn30/Git-trackpulse.git
cd Git-trackpulse
npm install
```

### 2. Run Locally (Development)

```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser. Click **Live Demo** to explore immediately, or enter any GitHub username to capture a live snapshot.

### 3. Optional Environment Variable

To increase server-side GitHub API rate limits for visitors who haven't entered their own token in Settings, create `.env.local`:

```env
GITHUB_TOKEN=your_read_only_github_token
```

### 4. Typecheck & Production Build

```bash
npm run typecheck
npm run build
npm run start
```

### 5. Deploy to Vercel

The repository includes [`vercel.json`](vercel.json) configured with `"framework": "nextjs"`:

```bash
npx vercel --prod
```

---

## REST API Reference

Both routes run as stateless Next.js App Router API handlers with **Zod** validation and optional `x-github-token` header forwarding.

### `GET /api/github/sync` — Fetch Live Account Snapshot

Captures profile metadata, repositories, paginated followers/following, open issues/PRs, contribution calendar, and (when authenticated) 14-day traffic metrics.

```bash
# Public sync (no token required)
curl "https://git-trackpulse.vercel.app/api/github/sync?username=Gunjannnn30"

# Authenticated sync (higher rate limit + real repo views/clones/referrers)
curl -H "x-github-token: ghp_YOUR_TOKEN" \
  "https://git-trackpulse.vercel.app/api/github/sync?username=Gunjannnn30"
```

| Parameter / Header | Location | Required | Description |
| :--- | :--- | :--- | :--- |
| `username` | Query | Yes | Valid GitHub handle (`[a-zA-Z0-9-]+`, 1–39 chars). |
| `x-github-token` | Header | No | Optional PAT (used only for this request, never stored). |

**Response Shape (`200 OK`)**:
```json
{
  "snapshot": {
    "id": "snap-205188653-...",
    "capturedAt": "2026-12-23T20:05:17.052Z",
    "profile": { "login": "Gunjannnn30", "id": 205188653, "followers": 3, "following": 3, "..." : "..." },
    "followers": [],
    "following": [],
    "repos": [],
    "trafficByRepo": {},
    "attention": [],
    "contributions": [],
    "starHistory": [{ "date": "2026-12-23", "totalStars": 0 }],
    "events": [],
    "source": "live",
    "tokenAuthenticated": false
  },
  "rateLimitRemaining": "55",
  "hasTrafficData": false
}
```

### `GET /api/github/repo` — Repository Deep-Dive Telemetry

Retrieves repository details, language byte map, latest 8 releases, open issues/PRs, and timestamped stargazer curve (first 100 stars).

```bash
curl "https://git-trackpulse.vercel.app/api/github/repo?owner=Gunjannnn30&repo=Git-trackpulse"
```

| Parameter / Header | Location | Required | Description |
| :--- | :--- | :--- | :--- |
| `owner` | Query | Yes | Repository owner username (`[a-zA-Z0-9-]+`). |
| `repo` | Query | Yes | Repository name (`[a-zA-Z0-9._-]+`). |
| `x-github-token` | Header | No | Optional PAT for higher quota or private repositories. |

---

## Build & Live Verification

Verified with `npm run typecheck` (`tsc --noEmit`) and `npm run build` (`next build`):

```text
Route (app)                                 Size  First Load JS
┌ ○ /                                    6.73 kB         128 kB
├ ○ /_not-found                             1 kB         104 kB
├ ƒ /api/github/repo                       127 B         103 kB
├ ƒ /api/github/sync                       127 B         103 kB
├ ○ /dashboard                           4.23 kB         245 kB
├ ○ /dashboard/attention                  3.8 kB         125 kB
├ ○ /dashboard/audience                  4.88 kB         123 kB
├ ○ /dashboard/contributions             3.99 kB         229 kB
├ ○ /dashboard/pulse                     4.47 kB         123 kB
├ ○ /dashboard/repositories              4.27 kB         126 kB
├ ƒ /dashboard/repositories/[name]        3.1 kB         244 kB
├ ○ /dashboard/settings                  3.96 kB         122 kB
├ ○ /demo                                  492 B         109 kB
└ ○ /icon.svg                                0 B            0 B

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

Live production smoke checks confirmed:
- `GET https://git-trackpulse.vercel.app/` → **`200 OK`**
- `GET https://git-trackpulse.vercel.app/dashboard` → **`200 OK`**
- `GET https://git-trackpulse.vercel.app/api/github/sync?username=Gunjannnn30` → **`200 OK`** (live GitHub profile JSON)
- All 8 live production pages visually captured and verified via headless Chromium (Playwright) at `1440×900 @2x`.

---

## Repository File Structure

```text
Git-trackpulse/
├── LICENSE                                       # MIT License (Gunjan Jain)
├── README.md                                     # Full project documentation & live screenshots
├── next.config.ts                                # Next.js config (GitHub avatar remote patterns)
├── package.json                                  # Dependencies & npm scripts
├── postcss.config.mjs                            # Tailwind CSS v4 PostCSS plugin
├── tsconfig.json                                 # Strict TypeScript compiler configuration
├── vercel.json                                   # Vercel Next.js framework preset
├── docs/
│   └── assets/                                   # Live production screenshots (1440×900 @2x)
│       ├── 01-landing.png
│       ├── 02-dashboard-overview.png
│       ├── 03-audience-diffing.png
│       ├── 04-repositories.png
│       ├── 05-repo-detail.png
│       ├── 06-contributions.png
│       ├── 07-attention.png
│       └── 08-pulse-card.png
└── src/
    ├── app/
    │   ├── globals.css                           # Design tokens, dark/light theme, telemetry grid
    │   ├── icon.svg                              # Brand pulse favicon
    │   ├── layout.tsx                            # Font pairing (Space Grotesk, Inter, JetBrains Mono)
    │   ├── page.tsx                              # Landing page & profile analyzer
    │   ├── demo/page.tsx                         # Instant 120-day demo launcher
    │   ├── api/github/
    │   │   ├── sync/route.ts                     # Profile, audience, repos, issues, contributions, traffic
    │   │   └── repo/route.ts                     # Repo languages, releases, stargazer timeline
    │   └── dashboard/
    │       ├── layout.tsx                        # Responsive AppShell wrapper
    │       ├── page.tsx                          # Overview telemetry dashboard
    │       ├── audience/page.tsx                 # Snapshot diffing, segments & Timeline drawer
    │       ├── repositories/
    │       │   ├── page.tsx                      # Filterable repo explorer & health grades
    │       │   └── [name]/page.tsx               # Single repository deep dive
    │       ├── contributions/page.tsx            # 52-week heatmap, streaks & weekday cadence
    │       ├── attention/page.tsx                # Open issues/PRs queue & upkeep checklist
    │       ├── pulse/page.tsx                    # Archetype breakdown & PNG card export
    │       └── settings/page.tsx                 # Local PAT, tracked accounts & JSON backup/restore
    ├── components/
    │   ├── theme-provider.tsx                    # Persistent dark/light theme context
    │   ├── trackpulse-provider.tsx               # Snapshot state, diffing, merge & sync context
    │   ├── shell/
    │   │   ├── app-shell.tsx                     # Layout frame with Escape-key drawer handling
    │   │   ├── sidebar.tsx                       # Desktop rail & mobile slide-over drawer
    │   │   └── topbar.tsx                        # Sync search bar, time range & theme controls
    │   ├── charts/
    │   │   ├── traffic-chart.tsx                 # Dual-series views & clones area chart
    │   │   ├── growth-chart.tsx                  # Cumulative star trajectory curve
    │   │   ├── language-chart.tsx                # Portfolio ring chart + legend
    │   │   └── contribution-heatmap.tsx          # Accessible 52-week heatmap grid
    │   ├── pulse/
    │   │   └── share-card-canvas.tsx             # HTML5 Canvas 1200×630 PNG card generator
    │   └── ui/
    │       ├── badge.tsx                         # Semantic Badge & EmptyState primitives
    │       ├── kpi-card.tsx                      # KPI card with delta trend indicator
    │       └── logo.tsx                          # TrackPulse SVG logo mark
    └── lib/
        ├── archetype.ts                          # Developer archetype & tier scoring engine
        ├── demo-data.ts                          # Deterministic 120-day demo snapshot generator
        ├── format.ts                             # Compact numbers, dates, deltas & language palette
        ├── health.ts                             # 6-check weighted repository health evaluator
        ├── snapshot-engine.ts                    # Numeric-ID diffing, traffic merge & streak math
        ├── storage.ts                            # localStorage archive & JSON export/import
        └── types.ts                              # Strict TypeScript domain interfaces
```

---

## Security & Privacy

- **Read-Only GitHub Access**: TrackPulse never writes, stars, follows, creates issues, or modifies any repository on GitHub.
- **No Server-Side Token Storage**: Optional Personal Access Tokens are stored strictly inside your browser's `localStorage` and forwarded only in the `x-github-token` request header to proxy requests to `api.github.com`.
- **Input Validation**: All API route query parameters are strictly validated with **Zod** before constructing GitHub API URLs.
- **Portable Data Ownership**: Remove any tracked account or export your entire archive as JSON anytime from `/dashboard/settings`.

---

## License

This project is released under the [MIT License](LICENSE) — © 2026 **Gunjan Jain** (`Gunjannnn30`).
