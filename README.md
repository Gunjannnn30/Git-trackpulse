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
- [Why I Made This Project](#why-i-made-this-project)
- [About This Project: The Problem & Solution](#about-this-project-the-problem--solution)
- [Core Technical Concepts](#core-technical-concepts)
- [Glossary of Technical Terms & Minor Definitions](#glossary-of-technical-terms--minor-definitions)
- [Tech Stack (Explained in Full Detail)](#tech-stack-explained-in-full-detail)
- [System Architecture](#system-architecture)
- [Deep-Dive: Engineering Modules & Exact Formulas](#deep-dive-engineering-modules--exact-formulas)
- [Comparison & Architecture Benchmarks](#comparison--architecture-benchmarks)
- [User Interface Walkthrough](#user-interface-walkthrough)
- [Installation & Quick Start](#installation--quick-start)
- [REST API Reference](#rest-api-reference)
- [Build & Live Verification](#build--live-verification)
- [Repository File Structure](#repository-file-structure)
- [Security & Privacy](#security--privacy)
- [Frequently Asked Questions (FAQ)](#frequently-asked-questions-faq)
- [License](#license)

---

## Product Demonstration

All screenshots below were captured directly from the live production deployment at **[https://git-trackpulse.vercel.app](https://git-trackpulse.vercel.app)** using headless Chromium (`Playwright`) at a **`1440×900` viewport with `device_scale_factor=2`** (crisp Retina/HiDPI rendering).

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

## Why I Made This Project

When you build and publish open-source projects on GitHub, two frustrating blind spots show up almost immediately:

1. **Your traffic history disappears before you can learn from it.** When a repository gets shared on Reddit, Hacker News, X, or LinkedIn, you see a brief spike in the *Insights → Traffic* tab — and **14 days later it is permanently wiped out**. A month later, you have no way to compare growth, measure whether a README rewrite improved views, or check how many clones followed a release.
2. **You have no memory of your audience or maintenance backlog.** GitHub tells you *how many* followers you have today, but never *who followed*, *who unfollowed*, or *whether someone simply changed their username*. Meanwhile, checking which of your repos are missing a license, description, homepage URL, or topics means opening every repository tab one by one.

Most existing analytics dashboards ask you to **create an account, set up a MongoDB cluster, wire up Firebase Auth, configure OAuth callbacks, deploy cloud workers, and hand over your GitHub Personal Access Token (PAT) to someone else's database** — all just to inspect your own profile!

I built **TrackPulse** to prove that you can get **genuinely useful, long-term GitHub analytics without that friction**:
- Open the site and **immediately explore a realistic 120-day demo** with zero login walls.
- Type **any GitHub username** to snapshot real live data in one click.
- Optionally add your own GitHub token **kept strictly inside your browser's `localStorage`** to unlock private repos, 5,000 req/hr rate limits, and permanent archiving of your 14-day traffic views and clones.
- Export and import your complete historical archive as a **portable JSON file** — meaning **you** own your data, not a SaaS vendor.

---

## About This Project: The Problem & Solution

When naive GitHub tracking scripts run in the real world, four predictable failure modes appear:

1. **14-Day Traffic Expiration**: GitHub's REST traffic endpoints (`/traffic/views`, `/traffic/clones`, `/traffic/popular/referrers`, `/traffic/popular/paths`) only store a rolling **14-day window**. Once a calendar day passes that cutoff, it cannot be retrieved again.
2. **Zero Audience Event History**: GitHub exposes *current state* (`followers`, `following`), not an *event stream*. There is no built-in audit log answering *"who followed or unfollowed me this week?"*.
3. **False Churn on Handle Renames**: A script that compares follower lists by username string (`"kieran_codes" !== "dev-kieran"`) incorrectly records **one fake unfollow and one fake new follow** whenever a developer renames their GitHub handle.
4. **Fragmented Repository Hygiene & Triage**: Open issues, pull requests awaiting review, outdated repos, and missing metadata (license, topics, description, homepage) are scattered across dozens of separate repository pages.

**TrackPulse** resolves each of these systematically:

| Default GitHub / Naive Script | Analytics Failure Mode | How TrackPulse Resolves It |
| :--- | :--- | :--- |
| **14-Day Rolling Traffic** | Historical spikes and long-term growth vanish after two weeks. | **Indefinite Traffic Merge Engine**: Deduplicates and merges each daily `{views, uniqueViews, clones, uniqueClones}` point across syncs using `Math.max` per ISO date key (`YYYY-MM-DD`). |
| **Username-Based List Diffing** | Handle renames trigger fake unfollow + new-follow events. | **Immutable Numeric-ID Matching**: Indexes followers and following by GitHub's permanent numeric `user.id`, cleanly flagging handle changes as `ID Renamed` events. |
| **No Triage Aggregation** | Open issues, PRs, and hygiene defects are scattered across repos. | **Unified Health Scorer & Attention Queue**: Grades every repo (`0–100`, `A–D`) across 6 weighted checks and centralizes open issues/PRs with age indicators (`10d+`). |
| **Heavy Auth & DB Onboarding** | Visitors hit a signup wall before seeing anything useful. | **Instant Demo + Local-First Storage**: Launches directly into a 120-day interactive workspace, syncs any live public username on demand, and persists archives locally with JSON backup/restore. |
| **Server-Side Token Storage** | Storing third-party GitHub PATs on a remote DB adds breach risk. | **Browser-Only Token Handling**: Optional PATs reside exclusively in client `localStorage` and are forwarded per-request via the `x-github-token` header — never logged or persisted server-side. |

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

### Key Architectural Ideas

- **Snapshot Diffing**: Instead of asking GitHub for "what changed?", TrackPulse saves a complete `ProfileSnapshot` at time `t₁` and another at time `t₂`, then computes the exact mathematical set difference (`Δ = t₂ - t₁`) to emit timestamped events (`followed`, `unfollowed`, `renamed`, `started_following`, `stopped_following`, `star_delta`).
- **Immutable Primary Key Indexing**: Mutable display strings (usernames/handles) make unreliable database keys. TrackPulse keys people by GitHub's immutable integer `user.id` and repositories by immutable integer `repo.id`.
- **Idempotent Time-Series Merging**: Running the same sync twice within an hour produces the exact same traffic curve — zero duplicate dates and zero data regression — because each date bucket takes the maximum observed count (`Math.max(old, next)`).
- **Multi-Source Graceful Degradation**: External APIs fail or rate-limit. For contribution heatmaps, TrackPulse attempts **GitHub GraphQL** (when authenticated) → **Public Contributions API** → **Recent Public Events fallback**, so the UI always renders coherently without crashing.
- **Zero-Server-State Proxy Pattern**: Next.js API Route Handlers act as stateless pass-through proxies that validate inputs, attach GitHub API headers (`Accept`, `X-GitHub-Api-Version`, `User-Agent`, optional `Authorization`), fetch upstream in parallel (`Promise.all`), normalize responses, and immediately forget the token after the response finishes.

---

## Glossary of Technical Terms & Minor Definitions

This glossary explains **both major engineering concepts and minor UI/domain terms** used throughout the codebase and documentation:

### GitHub & Analytics Terms

| Term | Plain-English Definition | How TrackPulse Uses It |
| :--- | :--- | :--- |
| **Snapshot** | A frozen "photograph" of an account's stats at one exact moment in time. | Represented by `ProfileSnapshot` (profile, followers, following, repos, traffic, issues, contributions, star history, timestamp). |
| **Snapshot Diff / Diffing** | Comparing an older snapshot against a newer one to find what was added, removed, or modified. | `diffSnapshots(previous, current)` inside [`src/lib/snapshot-engine.ts`](src/lib/snapshot-engine.ts). |
| **Immutable Numeric User ID (`UID`)** | A permanent number assigned by GitHub when an account is created. It never changes, even if the user changes their `@username`. | Used as the `Map<number, GitHubIdentity>` key so renamed accounts are never miscounted as unfollows. |
| **Handle / Login** | The mutable `@username` string shown in GitHub URLs (e.g., `github.com/Gunjannnn30`). | Displayed in the UI; changes under the same `UID` emit an `ID Renamed` event. |
| **Mutuals** | Developers who follow you **and** whom you follow back (`followers ∩ following`). | Shown as a dedicated tab on `/dashboard/audience`. |
| **Fans** | Developers who follow you, whom you do **not** currently follow back (`followers \ following`). | Dedicated segment on `/dashboard/audience`. |
| **Not Following Back** | Developers you follow who do **not** follow you back (`following \ followers`). | Dedicated segment on `/dashboard/audience`. |
| **Churn / Net Audience** | Audience gain minus audience loss over a period (`new follows − unfollows`). | Protected from false spikes by rename-safe ID matching. |
| **Page View vs. Unique View** | A *view* counts every page load (one person refreshing 5 times = 5 views). A *unique view* counts distinct visitors (those 5 reloads = 1 unique). | Both are preserved per day in `TrafficPoint` (`views`, `uniqueViews`). |
| **Clone vs. Fork** | A *clone* downloads the repo via `git clone` (local copy). A *fork* creates a linked copy on GitHub under another user's account. | `clones` / `uniqueClones` come from the Traffic API (PAT required); `forks_count` is public. |
| **Referrer** | The external website or domain that sent visitors to your repository (e.g., `news.ycombinator.com`, `google.com`, `reddit.com`). | Shown under **Top Referrers** on each repository's deep-dive page. |
| **Popular Path** | The specific pages inside a repository receiving the most traffic (e.g., `/README.md`, `/releases`, `/issues`). | Shown under **Popular Pages** on each repository's deep-dive page. |
| **SPDX License** | Standard identifier codes for software licenses (e.g., `MIT`, `Apache-2.0`, `GPL-3.0`). | Read from `repo.license.spdx_id` (ignoring `NOASSERTION`) to score the **License** health check. |
| **Stargazer Timestamp** | The exact date and time a user clicked the ⭐ Star button on a repository. | Requested via GitHub's special header `Accept: application/vnd.github.star+json` to build the cumulative star growth curve. |
| **Contribution Level (`0–4`)** | GitHub's quartile intensity bucket for each day on the heatmap (`0` = none, `1` = low, `4` = peak day). | Mapped to emerald color shades inside `ContributionHeatmap`. |
| **Current Streak vs. Longest Streak** | *Current streak*: consecutive active days up to today/yesterday. *Longest streak*: best consecutive run in the past 365 days. | `calculateStreaks()` intentionally allows *today* to be `0` without breaking yesterday's active streak! |
| **Personal Access Token (`PAT`)** | A secret password-like string generated in GitHub Settings (`ghp_...` or `github_pat_...`) that authenticates API requests. | Optional. Stored only in your browser's `localStorage`; lifts rate limits and unlocks private/traffic endpoints. |
| **Rate Limit** | The maximum number of API requests GitHub allows per hour (**60/hr** unauthenticated vs. **5,000/hr** with a PAT). | Tracked via GitHub's `x-ratelimit-remaining` response header and displayed in Settings. |
| **Push Freshness** | How many days have elapsed since the repository's last code push (`repo.pushed_at`). | A repo passes the **Recent Activity** health check when pushed within **90 days**. |
| **Staleness Badge** | A visual warning tag highlighting open issues or PRs waiting longer than 10 days (`10d old`). | Rendered in **Needs Attention** (`/dashboard/attention`). |

### Web Engineering & Infrastructure Terms

| Term | Plain-English Definition | How TrackPulse Uses It |
| :--- | :--- | :--- |
| **Local-First Architecture** | Apps where data lives primarily on the user's own device rather than on a central cloud database. | All snapshot history persists in the browser via `localStorage` with JSON import/export. |
| **`localStorage`** | A built-in browser key-value database that survives page reloads and browser restarts (typically ~5–10 MB per origin). | Stores workspaces (`trackpulse:ws:<user>`), active user, theme, and optional PAT (`trackpulse:gh-token`). |
| **Storage Quota Compaction** | Automatically trimming older records when `localStorage` runs out of space instead of throwing a crash error. | If saving up to 60 snapshots throws a quota error, `saveSnapshot()` keeps the most recent 10 snapshots gracefully. |
| **REST API** | Web API style using standard HTTP URLs and methods (`GET`, `POST`) that return structured JSON. | Used by both GitHub (`api.github.com/users/...`) and TrackPulse (`/api/github/sync`, `/api/github/repo`). |
| **GraphQL API** | Query language where the client requests the *exact* nested fields it needs in a single `POST` request. | Used in `/api/github/sync` when a PAT is present to retrieve the exact 365-day `contributionCalendar`. |
| **Server Proxy (BFF Pattern)** | A thin server layer ("Backend for Frontend") sitting between the browser and third-party APIs. | Prevents CORS issues, validates inputs, attaches optional `GITHUB_TOKEN` env fallback, and normalizes payloads. |
| **CORS** | *Cross-Origin Resource Sharing* — browser security rule blocking random sites from reading external APIs directly unless allowed. | Calling `/api/github/*` on the same origin cleanly avoids browser CORS headaches. |
| **HTTP Header (`x-github-token`)** | Extra key-value metadata sent alongside an HTTP request rather than inside the URL. | Keeps tokens out of browser history, server access logs, and URL query strings. |
| **Bearer Token** | Standard HTTP authorization scheme (`Authorization: Bearer <token>`). | Used server-side when forwarding the optional PAT or `GITHUB_TOKEN` to GitHub's API. |
| **HTTP Status Codes** | Standardized 3-digit codes summarizing request outcome: `200` (OK), `400` (Bad Input), `404` (Not Found), `429` (Rate Limited), `502` (Upstream Error). | Returned explicitly by `/api/github/sync` so the UI displays clear, actionable error messages. |
| **Idempotent** | An operation you can execute multiple times with the same input and get the exact same result without unintended duplication. | `mergeTrafficHistory()` is idempotent — syncing twice produces one clean point per date. |
| **Zod Schema Validation** | Runtime TypeScript validation library ensuring untrusted user input matches strict rules before execution. | Validates `username` (`/^[a-zA-Z0-9-]+$/`, 1–39 chars) and `repo` names to prevent path injection or malformed URLs. |
| **Regex (Regular Expression)** | A compact pattern-matching syntax used to verify string shapes (like allowed characters in a GitHub handle). | Guards query params in both API routes. |
| **App Router** | Next.js's modern file-system router where folders inside `src/app/` become URL routes automatically. | Maps `src/app/dashboard/audience/page.tsx` → `/dashboard/audience`. |
| **Static Prerendering (`○`) vs. Dynamic (`ƒ`)** | `○` pages are pre-built into static HTML at build time (instant loading). `ƒ` routes execute on-demand per request. | Dashboard shells are `○`; API routes and `/dashboard/repositories/[name]` are `ƒ`. |
| **Hydration** | The moment React attaches interactive event handlers and browser state (`localStorage`) onto server-rendered HTML. | TrackPulse tracks a `hydrated` flag in `TrackPulseProvider` to prevent SSR/client mismatch warnings. |
| **React Context** | A mechanism for sharing global state (active snapshot, theme, time range, sync status) across deeply nested components without prop-drilling. | Implemented in `ThemeProvider` and `TrackPulseProvider`. |
| **Logarithmic Scaling (`log₁₀`)** | Mathematical curve that compresses huge differences (`10` vs `10,000`) into readable scores (`0–100`) so small creators aren't crushed to zero. | Used in `archetype.ts` for **Impact** (`log10(stars + 2) * 32`) and **Audience** (`log10(followers + forks + 2) * 34`). |
| **Deterministic Pseudo-Random Generator** | Math function (`sin` hash seed) that always produces the *same* "random-looking" dataset every time it runs. | Powers the realistic 120-day demo workspace so every visitor sees consistent charts and spikes. |
| **Tabular Numerals (`tabular-nums`)** | Font feature forcing every digit (`0–9`) to occupy identical horizontal width so numbers never jitter when changing. | Applied to KPI values, table columns, and delta badges. |
| **Design Tokens (CSS Custom Properties)** | Named color/surface variables (`--bg-canvas`, `--accent-pulse`) reused across components for instant dark/light theming. | Defined in [`src/app/globals.css`](src/app/globals.css) under `:root` and `:root[data-theme="light"]`. |
| **HTML5 Canvas 2D API** | Built-in browser pixel-drawing engine capable of generating and exporting images directly in JavaScript. | Draws and downloads the `1200×630` PNG **Developer Pulse Card** without a backend image server. |
| **SVG (Scalable Vector Graphics)** | Resolution-independent XML vector format that stays razor sharp at any zoom level. | Used for the TrackPulse logo, favicon (`icon.svg`), Lucide icons, and Recharts chart layers. |
| **ARIA / WCAG Accessibility** | Web standards making apps usable via keyboards and screen readers (`aria-current="page"`, `aria-label`, `role="dialog"`, `role="region"`, `Escape` key dismissal). | Applied across nav rails, drawers, scrollable tables, heatmap cells, and error alerts. |
| **`prefers-reduced-motion`** | OS-level accessibility setting respected in CSS to disable animations for users sensitive to motion. | Enforced globally inside [`src/app/globals.css`](src/app/globals.css). |
| **Device Scale Factor (`@2x`)** | Ratio between physical display pixels and CSS pixels (e.g., Retina screens render `2880×1800` physical pixels inside a `1440×900` layout). | Used by Playwright when capturing the README screenshots for crisp text and charts. |
| **Delta Percentage (`Δ%`)** | Relative percentage change between the current window and the equal-length window right before it (`((cur - prev) / |prev|) * 100`). | Computed by `formatPercentDelta()` in [`src/lib/format.ts`](src/lib/format.ts); handles divide-by-zero cleanly when `prev === 0`. |

---

## Tech Stack (Explained in Full Detail)

Every single dependency in [`package.json`](package.json) was chosen deliberately to keep the bundle fast, strictly typed, maintainable, and free to deploy.

### Core Framework & Runtime

| Technology | Version | What It Is | Why It Was Chosen Over Alternatives | How TrackPulse Uses It |
| :--- | :--- | :--- | :--- | :--- |
| **Next.js (App Router + Turbopack)** | `^15.2.4` (built on `15.5.31`) | Full-stack React framework combining file-system routing, static prerendering, API Route Handlers, and font optimization. | Eliminates maintaining a separate Express/FastAPI backend server and CORS setup. Turbopack provides near-instant local hot reloads. | Powers all 9 UI pages, dynamic route `/dashboard/repositories/[name]`, and stateless API endpoints `/api/github/sync` & `/api/github/repo`. |
| **React & React DOM** | `^19.0.0` | Component-driven UI library managing declarative rendering, hooks, and interactive state. | Industry standard with strong TypeScript support and ecosystem compatibility; pairs natively with Next.js 15 App Router. | Uses `useState`, `useMemo`, `useCallback`, `useEffect`, `useContext`, and React 19's `use(params)` hook for async route parameters. |
| **TypeScript** | `^5.7.3` | Statically typed superset of JavaScript that checks types at compile time before code ever runs in production. | Prevents silent `undefined` bugs across deeply nested GitHub API payloads, chart series, and snapshot diffs. | Configured in **`strict: true`** mode ([`tsconfig.json`](tsconfig.json)). Every entity (`ProfileSnapshot`, `AudienceEvent`, `RepoTraffic`, `RepoHealth`) is strictly typed in [`src/lib/types.ts`](src/lib/types.ts). |
| **Node.js** | `24.x` (supports `20+`) | Server-side JavaScript runtime executing Next.js builds and serverless API route handlers. | Native `fetch` API, zero cold-start overhead on modern Vercel runtimes, single language across client and server. | Runs API route handlers (`src/app/api/github/*`) and production builds. |

### Styling, Typography & Visual System

| Technology | Version | What It Is | Why It Was Chosen Over Alternatives | How TrackPulse Uses It |
| :--- | :--- | :--- | :--- | :--- |
| **Tailwind CSS v4 + `@tailwindcss/postcss`** | `^4.0.9` | Utility-first CSS framework compiled at build time via CSS-native `@theme inline` tokens and PostCSS. | Ships zero unused CSS, offers faster compile times than v3, and integrates cleanly with custom CSS variables for dynamic theming. | Styles all responsive grids, cards, drawers, badges, and focus states using semantic token aliases (`bg-canvas`, `bg-surface`, `text-pulse`, `text-signal`, `text-warn`, `text-loss`). |
| **`clsx` + `tailwind-merge`** | `^2.1.1` / `^3.0.2` | Tiny utility helpers for conditional class joining and resolving conflicting Tailwind classes (`px-2 px-4` → `px-4`). | Standard lightweight combo (`cn()` helper) preventing subtle CSS specificity bugs when composing reusable components. | Exported via `cn()` inside [`src/lib/format.ts`](src/lib/format.ts) and used in `KpiCard`, `Badge`, `Sidebar`, `Topbar`, and `Logo`. |
| **`next/font/google`** | Built-in | Next.js optimizer that self-hosts Google Fonts at build time with zero layout shift (CLS). | Avoids runtime round-trips to Google CDN and eliminates jarring font flash on first paint. | Loads **Space Grotesk** (display headings), **Inter** (clean UI body), and **JetBrains Mono** (metrics, handles, timestamps, tables). |
| **Lucide React** | `^0.475.0` | Open-source tree-shakable vector icon library. | Only the exact icons imported are bundled, keeping JavaScript payloads small while maintaining uniform stroke geometry. | Renders crisp UI icons across navigation, KPI cards, attention inbox, status indicators, and settings. |

### Data Visualization & Graphics

| Technology | Version | What It Is | Why It Was Chosen Over Alternatives | How TrackPulse Uses It |
| :--- | :--- | :--- | :--- | :--- |
| **Recharts** | `^2.15.1` | Declarative React charting library built on composable SVG primitives (`AreaChart`, `PieChart`, `BarChart`). | Declarative JSX API integrates smoothly with React state and Tailwind theme CSS variables (`var(--bg-surface)`, `var(--border-line)`). | Powers `TrafficChart` (views & clones dual area chart), `GrowthChart` (star trajectory), `LanguageChart` (portfolio donut), and `ContributionsPage` (weekday cadence bar chart). |
| **HTML5 Canvas 2D API** | Web Standard | Native browser raster graphics API for programmatic drawing and PNG encoding (`canvas.toDataURL("image/png")`). | Zero server-side headless Chrome / Satori / Cloudinary costs; generates high-resolution shareable cards instantly offline. | Powers `ShareCardCanvas` ([`src/components/pulse/share-card-canvas.tsx`](src/components/pulse/share-card-canvas.tsx)) drawing the `1200×630` Developer Pulse Card. |
| **Custom Accessible SVG / Grid Heatmap** | Web Standard | Lightweight 52-week CSS/button grid rendered directly from contribution quartiles (`0–4`). | Avoids shipping a bloated calendar charting dependency and enables native keyboard focus (`Tab` + focus tooltip) on every day tile. | Powers `ContributionHeatmap` ([`src/components/charts/contribution-heatmap.tsx`](src/components/charts/contribution-heatmap.tsx)). |

### Validation, APIs & Storage

| Technology | Version | What It Is | Why It Was Chosen Over Alternatives | How TrackPulse Uses It |
| :--- | :--- | :--- | :--- | :--- |
| **Zod** | `^3.24.2` | TypeScript-first schema declaration and runtime validation library. | Clean error messages, zero dependencies, and strict regex/length constraints prevent malformed or malicious API route inputs. | Validates query parameters in `/api/github/sync` (`username`) and `/api/github/repo` (`owner`, `repo`). |
| **GitHub REST API (`2022-11-28`)** | External API | Official GitHub JSON endpoints for users, repos, followers, following, issues, PRs, releases, languages, stargazers, and traffic. | Canonical, version-pinned source of truth for GitHub account telemetry. | Queried concurrently via `Promise.all` inside `/api/github/sync` and `/api/github/repo` with explicit `X-GitHub-Api-Version: 2022-11-28`. |
| **GitHub GraphQL API** | External API | Official GraphQL endpoint (`api.github.com/graphql`) returning nested contribution calendars. | Only official GitHub API exposing exact 365-day `contributionCalendar` counts and quartile levels (requires token). | Called automatically inside `/api/github/sync` whenever a PAT or `GITHUB_TOKEN` is available. |
| **Public Contributions API Fallback** | External API | Community read-only JSON endpoint (`github-contributions-api.jogruber.de/v4/<user>?y=last`). | Allows visitors *without* a GitHub PAT to still see a real 52-week contribution heatmap immediately. | Used when GraphQL isn't authenticated; gracefully degrades to recent public events if unreachable. |
| **Web Storage API (`localStorage`)** | Web Standard | Synchronous client-side key-value persistence built into every browser. | Delivers instant zero-database setup, complete user privacy, and \$0 hosting costs. | Managed exclusively through [`src/lib/storage.ts`](src/lib/storage.ts) with quota compaction and JSON export/import. |

### Deployment & QA Tooling

| Technology | What It Is | How TrackPulse Uses It |
| :--- | :--- | :--- |
| **Vercel** | Cloud platform for Next.js static assets and serverless API Route Handlers. | Hosts `https://git-trackpulse.vercel.app` using [`vercel.json`](vercel.json) (`"framework": "nextjs"`). |
| **Playwright (Headless Chromium)** | Browser automation framework for rendering and inspecting real live web pages. | Captured all 8 live Retina (`1440×900 @2x`) screenshots committed to [`docs/assets/`](docs/assets/). |
| **Git & GitHub** | Version control and remote source hosting. | Sole-author repository at [github.com/Gunjannnn30/Git-trackpulse](https://github.com/Gunjannnn30/Git-trackpulse). |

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

## Deep-Dive: Engineering Modules & Exact Formulas

### 1. Rename-Safe Snapshot Diff Engine ([`src/lib/snapshot-engine.ts`](src/lib/snapshot-engine.ts))
- Builds `Map<number, GitHubIdentity>` lookup tables keyed by permanent numeric `user.id` for both `followers` and `following`.
- **ID only in current** → emits `followed` (or `started_following`).
- **ID in both, but `old.login !== new.login`** → emits `renamed` with `previousLogin`, `login`, and `userId`.
- **ID only in previous** → emits `unfollowed` (or `stopped_following`).
- **Repository star delta** → compares `stargazers_count` keyed by immutable numeric `repo.id` to record positive or negative `star_delta` events.
- **Audience Segmentation** → computes `mutuals`, `fans`, `notFollowingBack`, and `renamedEvents` live via `computeAudienceSegments()`.
- **Streak Logic (`calculateStreaks`)** → sorts contribution days chronologically, counts total contributions, active days (`count > 0`), longest consecutive run, and current streak (allowing today to be `0` without breaking yesterday's active run).

### 2. Long-Term Traffic Archiving (`mergeTrafficHistory`)
- Merges incoming 14-day GitHub traffic windows with stored history indexed by `YYYY-MM-DD`.
- Uses `Math.max(existing, incoming)` on `views`, `uniqueViews`, `clones`, and `uniqueClones` so overlapping syncs are idempotent and partial intra-day captures never overwrite finalized counts.
- Preserves latest non-empty `referrers` and `popularPaths` snapshots.

### 3. Repository Upkeep Health Scorer ([`src/lib/health.ts`](src/lib/health.ts))
Every repository is graded out of `100` using six deterministic weighted checks:

| Check | Weight | Pass Criteria |
| :--- | :--- | :--- |
| **Description** | `18` | Present and ≥ 12 characters |
| **License** | `18` | Recognized SPDX or license name attached |
| **Topics** | `16` | At least 2 discovery topics configured |
| **Live URL** | `14` | Non-empty homepage / deployment URL |
| **Recent Activity** | `22` | Pushed within the last 90 days |
| **Issue Hygiene** | `12` | Open issues count ≤ 15 |

Grades map cleanly as: **`A`** (`86–100`), **`B`** (`68–85`), **`C`** (`48–67`), **`D`** (`0–47`).

### 4. Developer Archetype & Exact Formulas ([`src/lib/archetype.ts`](src/lib/archetype.ts))

The Pulse Card evaluates five normalized dimensions (`0–100`):

- **Impact** = `min(100, round(log₁₀(totalStars + 2) × 32))`
- **Consistency** = `min(100, round((longestStreak / 60) × 60 + (activeDays / 200) × 40))`
- **Audience** = `min(100, round(log₁₀(followers + totalForks + 2) × 34))`
- **Craft & Hygiene** = mean repository health score (`0–100`)
- **Stack Breadth** = `min(100, round((uniqueLanguages / 8) × 100))`

Composite score formula:

`composite = round(0.25 × Impact + 0.25 × Consistency + 0.20 × Audience + 0.20 × Craft + 0.10 × StackBreadth)`

- **Archetype Selection Priority**:
  1. *Open-Source Catalyst* — `Impact ≥ 75` **and** `Audience ≥ 70`
  2. *Momentum Architect* — `Consistency ≥ 75`
  3. *Systems Polyglot* — `Stack Breadth ≥ 75`
  4. *Repository Steward* — `Craft & Hygiene ≥ 80`
  5. *Precision Builder* — default fallback
- **Tier Labels**: `Tier S · Signal Leader` (`≥82`), `Tier I · High Velocity` (`≥68`), `Tier II · Consistent Shipper` (`≥52`), `Tier III · Active Creator` (`≥36`), `Tier IV · Rising` (`<36`).

### 5. Storage & Backup Manager ([`src/lib/storage.ts`](src/lib/storage.ts))
- Persists workspaces under `trackpulse:ws:<username_lowercase>` (capped at **`60` snapshots per account**).
- Automatically compacts to the latest `10` snapshots if the browser hits its `localStorage` quota limit.
- Stores the active username (`trackpulse:active-user`), theme preference (`trackpulse:theme`), and optional PAT (`trackpulse:gh-token`).
- Supports validated **Export JSON Backup** and **Import JSON Backup** on `/dashboard/settings`.

---

## Comparison & Architecture Benchmarks

| Dimension | Default GitHub UI | Heavy Multi-Service Stack (FastAPI + DB + Auth + Lambda) | **TrackPulse (This Project)** |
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

Additional UX details: responsive **dark/light theme toggle**, **Escape-dismissible** mobile navigation & Snapshot Timeline drawers, `tabular-nums` alignment on all numbers, and semantic accessible tables (`role="region"`, `tabindex="0"`, `aria-current="page"`).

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

Captures profile metadata, up to 100 recently updated repositories, paginated followers/following (up to 300 each per sync), open issues/PRs across the top 4 repos with open issues, contribution calendar, and (when a user PAT is supplied) 14-day traffic metrics across top 8 non-fork, non-archived repos.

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

**Possible HTTP Status Codes**: `200` (OK), `400` (Invalid username format), `404` (GitHub user not found), `429` (Rate limit reached or forbidden), `502` (Upstream GitHub error).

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

Retrieves repository details, language byte map, latest 8 releases, top 10 open issues/PRs, and timestamped stargazer curve (first 100 stars).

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

## Frequently Asked Questions (FAQ)

### 1. Why don't I see traffic views or clones for another developer's public repository?
GitHub strictly restricts repository traffic endpoints (`/traffic/views`, `/traffic/clones`, `/traffic/popular/referrers`, `/traffic/popular/paths`) to users who have **push (write/admin) access** to that repository. You can view real traffic for **your own** repositories by adding a PAT with `repo` (or fine-grained `Administration: Read` + `Contents: Read`) scope in **Settings**.

### 2. Is my GitHub Personal Access Token (PAT) safe?
Yes. Your token is saved **only** inside your browser's `localStorage` (`trackpulse:gh-token`). It is never written to any backend database, file, or analytics tool. On sync, it is forwarded in an HTTP header (`x-github-token`) solely for that single proxy request to `api.github.com`, and discarded immediately afterward. You can delete it anytime from `/dashboard/settings`.

### 3. Why does TrackPulse use `localStorage` instead of MongoDB or PostgreSQL?
To remove friction and maximize privacy. Most developers want to explore an analytics tool *before* provisioning databases, auth providers, and cloud crons. Storing archives locally keeps hosting cost at **\$0**, avoids centralizing user tokens, and works out of the box immediately after cloning or visiting the live URL.

### 4. What happens if I clear my browser cache or switch laptops?
Clearing site data removes `localStorage`. To protect long-term history or move it to another device, open **Settings → Export JSON Backup** periodically, then use **Import JSON Backup** on the new browser or device to restore every snapshot, traffic curve, and diff event intact.

### 5. How does TrackPulse detect a renamed GitHub account without counting it as an unfollow?
Every GitHub account has a permanent numeric `id` (e.g., `UID 10102`). TrackPulse builds `Map<number, GitHubIdentity>` tables instead of comparing string usernames. If `UID 10102` exists in both snapshots with a different `login` string (`kieran_codes` → `dev-kieran`), it records an **`ID Renamed`** event instead of a false unfollow + follow pair.

### 6. Why does the live demo already show 120 days of charts and events?
The demo workspace uses a **deterministic pseudo-random generator** ([`src/lib/demo-data.ts`](src/lib/demo-data.ts)) so visitors can immediately explore realistic traffic retention, spikes, rename events, referrers, popular paths, health grades, and the Pulse Card without waiting weeks to accumulate real snapshots.

### 7. Why does my *live* profile only show 1 snapshot and no audience events right after my first sync?
Audience events (`followed`, `unfollowed`, `renamed`, `star_delta`) represent **changes between two points in time**. Your first sync establishes your baseline snapshot (`Snapshot #1`). Re-sync later (e.g., the next day or week) and TrackPulse automatically diffs against your baseline to populate your event timeline.

### 8. What if an account has more than 300 followers or following?
To stay fast and avoid exhausting GitHub's unauthenticated rate limit (`60 req/hr`), `/api/github/sync` currently paginates up to **3 pages × 100 users = 300 followers and 300 following** per sync. You can raise `maxPages` in [`src/app/api/github/sync/route.ts`](src/app/api/github/sync/route.ts) when running with a PAT (`5,000 req/hr`).

### 9. Why do I sometimes see a GitHub API rate-limit error (`429`)?
GitHub limits unauthenticated IP addresses to **60 API requests per hour**. Since each sync fetches profile, repos, followers, following, events, and issues in parallel, a shared cloud IP can hit that ceiling quickly. Adding a free read-only PAT in **Settings** immediately increases your personal quota to **5,000 requests per hour**.

### 10. How are contribution streaks calculated if I haven't committed yet *today*?
In `calculateStreaks()` ([`src/lib/snapshot-engine.ts`](src/lib/snapshot-engine.ts)), if the very last entry (today) has `0` contributions, TrackPulse skips it and counts backward from *yesterday* — so your active streak stays alive until the day actually ends without a commit.

### 11. Why does the Pulse Card use logarithmic (`log₁₀`) scaling?
Without logarithmic scaling, a developer with 50,000 stars would flatten everyone with 50 or 500 stars down near `0`. Using `log₁₀` compresses orders of magnitude into a fair, readable `0–100` scale while still rewarding major open-source impact.

### 12. Why did one of my repositories receive Grade `C` or `D`?
Open that repository's detail page (or **Needs Attention → Upkeep Checklist**) to see the exact failing checks among the 6 criteria: Description (`≥12 chars`), License, Topics (`≥2`), Live URL, Recent Activity (`≤90 days`), and Issue Hygiene (`≤15 open issues`). Adding missing metadata immediately boosts your grade on the next sync.

### 13. Does TrackPulse ever write, follow, unfollow, star, or delete anything on my GitHub?
**Never.** All requests are strictly read-only (`GET` REST requests and a read-only GraphQL query). TrackPulse cannot modify your repositories, followers, or settings.

### 14. Can I analyze private repositories?
Yes, if you supply a PAT with `repo` scope in **Settings** and sync your own handle. Note that GitHub's API only returns private repos to a token owned by that account or with explicit collaborator access.

### 15. How many snapshots are kept per account?
Up to **`60` snapshots per tracked username** (`MAX_SNAPSHOTS_PER_USER = 60` in [`src/lib/storage.ts`](src/lib/storage.ts)). Merged traffic history inside the latest snapshot continues growing forward beyond 60 syncs. If browser storage nears capacity, TrackPulse automatically compacts older snapshots while keeping your latest 10 intact.

### 16. Can I self-host TrackPulse or fork it for my own team?
Yes — it is released under the permissive **MIT License**. Clone the repo, optionally set `GITHUB_TOKEN` in your environment variables, and run `npm run build && npm run start` on any Node.js 20+ host or deploy to Vercel in one command (`npx vercel --prod`).

---

## License

This project is released under the [MIT License](LICENSE) — © 2026 **Gunjan Jain** (`Gunjannnn30`).
