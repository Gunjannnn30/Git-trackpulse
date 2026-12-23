import type {
  AttentionItem,
  AudienceEvent,
  ContributionDay,
  GitHubIdentity,
  ProfileSnapshot,
  RepoSummary,
  RepoTraffic,
  TrafficPoint,
} from "./types";

function dateIsoDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function deterministic(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function buildDailyTraffic(seedBase: number, baseViews: number): TrafficPoint[] {
  const points: TrafficPoint[] = [];
  for (let i = 119; i >= 0; i -= 1) {
    const wave = 1 + 0.35 * Math.sin(i / 6 + seedBase);
    const trend = 1 + (119 - i) * 0.008;
    const noise = 0.72 + deterministic(seedBase * 100 + i) * 0.65;
    const spike = i === 18 || i === 44 || i === 73 ? 2.4 : 1;
    const views = Math.max(2, Math.round(baseViews * wave * trend * noise * spike));
    const uniqueViews = Math.max(1, Math.round(views * (0.56 + deterministic(i + 3) * 0.16)));
    const clones = Math.max(0, Math.round(views * (0.09 + deterministic(i + 9) * 0.08)));
    const uniqueClones = Math.max(0, Math.round(clones * 0.74));
    points.push({
      date: dateIsoDaysAgo(i),
      views,
      uniqueViews,
      clones,
      uniqueClones,
    });
  }
  return points;
}

function buildContributions(): ContributionDay[] {
  const days: ContributionDay[] = [];
  for (let i = 364; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const dayOfWeek = d.getDay();
    const weekendFactor = dayOfWeek === 0 || dayOfWeek === 6 ? 0.55 : 1;
    const r = deterministic(i * 3.7 + 11) * weekendFactor;
    let count = 0;
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (r > 0.78) {
      count = Math.round(10 + deterministic(i + 2) * 14);
      level = 4;
    } else if (r > 0.58) {
      count = Math.round(6 + deterministic(i + 5) * 6);
      level = 3;
    } else if (r > 0.36) {
      count = Math.round(3 + deterministic(i + 8) * 4);
      level = 2;
    } else if (r > 0.2) {
      count = Math.round(1 + deterministic(i + 13) * 2);
      level = 1;
    }
    days.push({
      date: d.toISOString().slice(0, 10),
      count,
      level,
    });
  }
  return days;
}

const DEMO_USERS: GitHubIdentity[] = [
  { id: 10101, login: "aria-chen", avatar_url: "https://avatars.githubusercontent.com/u/10101?v=4", html_url: "https://github.com/aria-chen" },
  { id: 10102, login: "dev-kieran", avatar_url: "https://avatars.githubusercontent.com/u/10102?v=4", html_url: "https://github.com/dev-kieran" },
  { id: 10103, login: "maya-patel", avatar_url: "https://avatars.githubusercontent.com/u/10103?v=4", html_url: "https://github.com/maya-patel" },
  { id: 10104, login: "lucas-lindqvist", avatar_url: "https://avatars.githubusercontent.com/u/10104?v=4", html_url: "https://github.com/lucas-lindqvist" },
  { id: 10105, login: "nina-okafor", avatar_url: "https://avatars.githubusercontent.com/u/10105?v=4", html_url: "https://github.com/nina-okafor" },
  { id: 10106, login: "tomas-rivera", avatar_url: "https://avatars.githubusercontent.com/u/10106?v=4", html_url: "https://github.com/tomas-rivera" },
  { id: 10107, login: "sora-takahashi", avatar_url: "https://avatars.githubusercontent.com/u/10107?v=4", html_url: "https://github.com/sora-takahashi" },
  { id: 10108, login: "elena-rossi", avatar_url: "https://avatars.githubusercontent.com/u/10108?v=4", html_url: "https://github.com/elena-rossi" },
  { id: 10109, login: "omar-farooq", avatar_url: "https://avatars.githubusercontent.com/u/10109?v=4", html_url: "https://github.com/omar-farooq" },
  { id: 10110, login: "chloe-martin", avatar_url: "https://avatars.githubusercontent.com/u/10110?v=4", html_url: "https://github.com/chloe-martin" },
  { id: 10111, login: "finn-weber", avatar_url: "https://avatars.githubusercontent.com/u/10111?v=4", html_url: "https://github.com/finn-weber" },
  { id: 10112, login: "priya-nair", avatar_url: "https://avatars.githubusercontent.com/u/10112?v=4", html_url: "https://github.com/priya-nair" },
  { id: 10113, login: "jack-morris", avatar_url: "https://avatars.githubusercontent.com/u/10113?v=4", html_url: "https://github.com/jack-morris" },
  { id: 10114, login: "hana-kim", avatar_url: "https://avatars.githubusercontent.com/u/10114?v=4", html_url: "https://github.com/hana-kim" },
  { id: 10115, login: "ravi-sharma", avatar_url: "https://avatars.githubusercontent.com/u/10115?v=4", html_url: "https://github.com/ravi-sharma" },
  { id: 10116, login: "zoe-novak", avatar_url: "https://avatars.githubusercontent.com/u/10116?v=4", html_url: "https://github.com/zoe-novak" },
];

export function createDemoSnapshot(): ProfileSnapshot {
  const repos: RepoSummary[] = [
    {
      id: 901,
      name: "trackpulse",
      full_name: "demo-builder/trackpulse",
      description: "Long-term GitHub traffic archiving, numeric-ID follower diffing, and repository health telemetry.",
      html_url: "https://github.com/demo-builder/trackpulse",
      homepage: "https://trackpulse.example.dev",
      language: "TypeScript",
      stargazers_count: 428,
      forks_count: 52,
      watchers_count: 428,
      open_issues_count: 4,
      size: 6240,
      topics: ["github-analytics", "nextjs", "telemetry", "open-source"],
      license: "MIT",
      private: false,
      fork: false,
      archived: false,
      default_branch: "main",
      pushed_at: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      created_at: "2025-02-14T10:00:00Z",
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    },
    {
      id: 902,
      name: "edge-cron-kv",
      full_name: "demo-builder/edge-cron-kv",
      description: "Zero-cold-start scheduled snapshot collector backed by lightweight key-value storage.",
      html_url: "https://github.com/demo-builder/edge-cron-kv",
      homepage: "https://edge-cron.example.dev",
      language: "Rust",
      stargazers_count: 264,
      forks_count: 29,
      watchers_count: 264,
      open_issues_count: 3,
      size: 3180,
      topics: ["rust", "serverless", "cron", "observability"],
      license: "Apache-2.0",
      private: false,
      fork: false,
      archived: false,
      default_branch: "main",
      pushed_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      created_at: "2024-10-03T12:00:00Z",
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: 903,
      name: "prism-sql-lint",
      full_name: "demo-builder/prism-sql-lint",
      description: "Fast static analyzer catching expensive full-table scans and unsafe migrations in CI.",
      html_url: "https://github.com/demo-builder/prism-sql-lint",
      homepage: "https://prism-lint.example.dev",
      language: "Python",
      stargazers_count: 189,
      forks_count: 21,
      watchers_count: 189,
      open_issues_count: 6,
      size: 2040,
      topics: ["python", "sql", "linter", "ci"],
      license: "MIT",
      private: false,
      fork: false,
      archived: false,
      default_branch: "main",
      pushed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
      created_at: "2024-06-18T08:00:00Z",
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
    },
    {
      id: 904,
      name: "flux-charts-ui",
      full_name: "demo-builder/flux-charts-ui",
      description: "Accessible dark-first telemetry primitives and responsive sparklines for React 19.",
      html_url: "https://github.com/demo-builder/flux-charts-ui",
      homepage: null,
      language: "TypeScript",
      stargazers_count: 142,
      forks_count: 18,
      watchers_count: 142,
      open_issues_count: 2,
      size: 1880,
      topics: ["react", "charts", "a11y"],
      license: "MIT",
      private: false,
      fork: false,
      archived: false,
      default_branch: "main",
      pushed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 25).toISOString(),
      created_at: "2025-04-02T14:00:00Z",
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 25).toISOString(),
    },
    {
      id: 905,
      name: "go-webhook-relay",
      full_name: "demo-builder/go-webhook-relay",
      description: "Resilient GitHub webhook verifier, signature guard, and fan-out retry queue in Go.",
      html_url: "https://github.com/demo-builder/go-webhook-relay",
      homepage: null,
      language: "Go",
      stargazers_count: 96,
      forks_count: 11,
      watchers_count: 96,
      open_issues_count: 1,
      size: 1120,
      topics: ["golang", "webhooks"],
      license: null,
      private: false,
      fork: false,
      archived: false,
      default_branch: "main",
      pushed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 115).toISOString(),
      created_at: "2024-03-11T09:00:00Z",
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 115).toISOString(),
    },
    {
      id: 906,
      name: "dotfiles-lab",
      full_name: "demo-builder/dotfiles-lab",
      description: null,
      html_url: "https://github.com/demo-builder/dotfiles-lab",
      homepage: null,
      language: "Shell",
      stargazers_count: 34,
      forks_count: 5,
      watchers_count: 34,
      open_issues_count: 0,
      size: 420,
      topics: [],
      license: null,
      private: false,
      fork: false,
      archived: false,
      default_branch: "main",
      pushed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 34).toISOString(),
      created_at: "2023-11-22T18:00:00Z",
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 34).toISOString(),
    },
  ];

  const trafficByRepo: Record<string, RepoTraffic> = {
    trackpulse: {
      repoName: "trackpulse",
      daily: buildDailyTraffic(1, 88),
      referrers: [
        { referrer: "github.com", count: 1420, uniques: 810 },
        { referrer: "news.ycombinator.com", count: 960, uniques: 740 },
        { referrer: "google.com", count: 615, uniques: 490 },
        { referrer: "x.com", count: 380, uniques: 310 },
        { referrer: "reddit.com", count: 295, uniques: 240 },
      ],
      popularPaths: [
        { path: "/demo-builder/trackpulse", title: "Repository root", count: 2110, uniques: 1410 },
        { path: "/demo-builder/trackpulse/blob/main/README.md", title: "README.md", count: 690, uniques: 520 },
        { path: "/demo-builder/trackpulse/releases", title: "Releases", count: 340, uniques: 265 },
        { path: "/demo-builder/trackpulse/issues", title: "Issues", count: 210, uniques: 140 },
      ],
    },
    "edge-cron-kv": {
      repoName: "edge-cron-kv",
      daily: buildDailyTraffic(2, 42),
      referrers: [
        { referrer: "github.com", count: 520, uniques: 340 },
        { referrer: "crates.io", count: 310, uniques: 220 },
        { referrer: "google.com", count: 205, uniques: 165 },
      ],
      popularPaths: [
        { path: "/demo-builder/edge-cron-kv", title: "Repository root", count: 780, uniques: 540 },
        { path: "/demo-builder/edge-cron-kv/blob/main/src/main.rs", title: "src/main.rs", count: 190, uniques: 145 },
      ],
    },
    "prism-sql-lint": {
      repoName: "prism-sql-lint",
      daily: buildDailyTraffic(3, 28),
      referrers: [
        { referrer: "pypi.org", count: 390, uniques: 280 },
        { referrer: "github.com", count: 240, uniques: 170 },
      ],
      popularPaths: [
        { path: "/demo-builder/prism-sql-lint", title: "Repository root", count: 480, uniques: 340 },
      ],
    },
    "flux-charts-ui": {
      repoName: "flux-charts-ui",
      daily: buildDailyTraffic(4, 19),
      referrers: [
        { referrer: "npmjs.com", count: 220, uniques: 160 },
        { referrer: "github.com", count: 180, uniques: 120 },
      ],
      popularPaths: [
        { path: "/demo-builder/flux-charts-ui", title: "Repository root", count: 310, uniques: 225 },
      ],
    },
  };

  const starHistory: { date: string; totalStars: number }[] = [];
  let runningStars = 620;
  for (let i = 119; i >= 0; i -= 1) {
    const bump =
      i === 18 || i === 44 || i === 73
        ? Math.round(24 + deterministic(i) * 18)
        : Math.round(deterministic(i + 55) * 6);
    runningStars += bump;
    starHistory.push({
      date: dateIsoDaysAgo(i),
      totalStars: Math.min(1153, runningStars),
    });
  }
  starHistory[starHistory.length - 1].totalStars = 1153;

  const events: AudienceEvent[] = [
    {
      id: "demo-evt-1",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      type: "followed",
      userId: 10116,
      login: "zoe-novak",
      avatar_url: DEMO_USERS[15].avatar_url,
      html_url: DEMO_USERS[15].html_url,
    },
    {
      id: "demo-evt-2",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
      type: "star_delta",
      login: "demo-builder",
      repoName: "trackpulse",
      delta: 19,
      html_url: "https://github.com/demo-builder/trackpulse",
    },
    {
      id: "demo-evt-3",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 54).toISOString(),
      type: "renamed",
      userId: 10102,
      login: "dev-kieran",
      previousLogin: "kieran_codes",
      avatar_url: DEMO_USERS[1].avatar_url,
      html_url: DEMO_USERS[1].html_url,
    },
    {
      id: "demo-evt-4",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
      type: "followed",
      userId: 10115,
      login: "ravi-sharma",
      avatar_url: DEMO_USERS[14].avatar_url,
      html_url: DEMO_USERS[14].html_url,
    },
    {
      id: "demo-evt-5",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
      type: "unfollowed",
      userId: 10999,
      login: "legacy-bot-account",
      avatar_url: "https://avatars.githubusercontent.com/u/10999?v=4",
      html_url: "https://github.com/legacy-bot-account",
    },
    {
      id: "demo-evt-6",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 9).toISOString(),
      type: "star_delta",
      login: "demo-builder",
      repoName: "edge-cron-kv",
      delta: 11,
      html_url: "https://github.com/demo-builder/edge-cron-kv",
    },
  ];

  const attention: AttentionItem[] = [
    {
      id: 4001,
      number: 142,
      title: "Add CSV export option for long-term repository traffic table",
      repo: "trackpulse",
      html_url: "https://github.com/demo-builder/trackpulse/issues/142",
      kind: "issue",
      state: "open",
      author: "maya-patel",
      authorAvatar: DEMO_USERS[2].avatar_url,
      labels: [
        { name: "enhancement", color: "06b6d4" },
        { name: "good first issue", color: "10b981" },
      ],
      comments: 6,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: 4002,
      number: 139,
      title: "feat: detect handle changes across pagination boundaries",
      repo: "trackpulse",
      html_url: "https://github.com/demo-builder/trackpulse/pull/139",
      kind: "pr",
      state: "open",
      author: "lucas-lindqvist",
      authorAvatar: DEMO_USERS[3].avatar_url,
      labels: [{ name: "ready-for-review", color: "f59e0b" }],
      comments: 4,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 11).toISOString(),
    },
    {
      id: 4003,
      number: 58,
      title: "Support Postgres 17 EXPLAIN JSON format in cost analyzer",
      repo: "prism-sql-lint",
      html_url: "https://github.com/demo-builder/prism-sql-lint/issues/58",
      kind: "issue",
      state: "open",
      author: "nina-okafor",
      authorAvatar: DEMO_USERS[4].avatar_url,
      labels: [{ name: "bug", color: "f43f5e" }],
      comments: 9,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    },
    {
      id: 4004,
      number: 24,
      title: "chore: add retry backoff jitter configuration flag",
      repo: "edge-cron-kv",
      html_url: "https://github.com/demo-builder/edge-cron-kv/pull/24",
      kind: "pr",
      state: "open",
      author: "sora-takahashi",
      authorAvatar: DEMO_USERS[6].avatar_url,
      labels: [{ name: "needs-review", color: "a78bfa" }],
      comments: 2,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    },
  ];

  const followers = DEMO_USERS.slice(0, 12); // 12 followers
  const following = [...DEMO_USERS.slice(0, 8), ...DEMO_USERS.slice(12, 16)]; // 8 mutuals + 4 not following back

  return {
    id: "demo-snapshot-0",
    capturedAt: new Date().toISOString(),
    profile: {
      id: 88001122,
      login: "demo-builder",
      name: "Sample Workspace",
      bio: "Illustrative 120-day telemetry snapshot. Enter any GitHub username to sync your live profile.",
      avatar_url: "https://avatars.githubusercontent.com/u/9919?v=4",
      html_url: "https://github.com",
      company: "TrackPulse Demo",
      location: "Global",
      blog: "https://trackpulse.example.dev",
      twitter_username: null,
      public_repos: repos.length,
      public_gists: 8,
      followers: followers.length,
      following: following.length,
      created_at: "2022-05-10T00:00:00Z",
      updated_at: new Date().toISOString(),
    },
    followers,
    following,
    repos,
    trafficByRepo,
    attention,
    contributions: buildContributions(),
    starHistory,
    events,
    source: "demo",
    tokenAuthenticated: false,
  };
}
