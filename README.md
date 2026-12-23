# TrackPulse

**TrackPulse** is an original, local-first GitHub analytics, audience diffing, and repository telemetry platform built with **Next.js 15**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Recharts**.

**Live App:** [https://git-trackpulse.vercel.app](https://git-trackpulse.vercel.app) · **Live Demo:** [https://git-trackpulse.vercel.app/demo](https://git-trackpulse.vercel.app/demo)

GitHub discards repository traffic after **14 days** and provides no event log for **who followed, unfollowed, or renamed their handle**. TrackPulse solves that by capturing timestamped snapshots, matching accounts by immutable numeric GitHub user ID, and merging daily traffic history indefinitely — with zero mandatory signup or external database required.

## Key Features

- **Long-Term Traffic Archiving**: Merges GitHub views, clones, referrers, and popular paths across syncs so data stays preserved beyond the 14-day window (with an optional Personal Access Token).
- **Rename-Safe Audience Diffing**: Compares followers and following by numeric GitHub user ID so handle changes are flagged as `ID Renamed` events rather than phantom unfollows.
- **Audience Segmentation**: Browse Event History, Followers, Following, Mutuals, Fans, Not Following Back, and Renamed IDs with instant search and a Snapshot Timeline drawer.
- **Repository Health Scoring**: Automatically grades every repository (`A–D`, `0–100`) across description, license, topics, live URL, push freshness, and issue hygiene.
- **Deep-Dive Repo View**: Inspect star growth curves, language breakdowns, releases, referrers, popular pages, and upkeep checklists.
- **Contributions & Rhythm**: Interactive 52-week contribution heatmap, current/longest streak tracking, and weekday cadence chart.
- **Needs Attention Queue**: Triage open issues and pull requests waiting across active repositories with age badges.
- **Developer Pulse Card**: Computes an archetype profile and exports a crisp `1200×630` PNG share card directly from the browser.
- **Instant Live Demo**: Explore a rich 120-day workspace immediately before syncing your own GitHub account.
- **Portable JSON Backups**: Export and import your complete snapshot archive anytime.

## Architecture

```mermaid
flowchart LR
    U[Browser UI<br/>Next.js 15 + React 19] -->|Sync request| API[Next.js API Routes<br/>/api/github/*]
    API -->|REST / GraphQL| GH[GitHub API]
    API -->|Snapshot payload| U
    U -->|Numeric-ID diff & merge| LS[(localStorage Archive<br/>+ JSON Backup)]
```

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons
- **Server Proxy**: Next.js Route Handlers with Zod validation (`/api/github/sync`, `/api/github/repo`)
- **Privacy**: Optional GitHub Personal Access Tokens are stored strictly in browser `localStorage` and forwarded only via request header — never saved on any server.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Scripts

- `npm run dev` — Start development server with Turbopack
- `npm run typecheck` — Run TypeScript type checking
- `npm run build` — Create production build
- `npm run start` — Serve production build

## Optional Environment Variable

To increase unauthenticated server-side rate limits for visitors without their own token, set:

```env
GITHUB_TOKEN=your_read_only_token
```

## License

Released under the [MIT License](LICENSE) — © 2026 Gunjan Jain.
