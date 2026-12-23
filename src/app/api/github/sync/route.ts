import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type {
  AttentionItem,
  ContributionDay,
  GitHubIdentity,
  PopularPathItem,
  ProfileSnapshot,
  ReferrerItem,
  RepoSummary,
  RepoTraffic,
  TrafficPoint,
  UserProfile,
} from "@/lib/types";

const querySchema = z.object({
  username: z
    .string()
    .trim()
    .min(1)
    .max(39)
    .regex(/^[a-zA-Z0-9-]+$/, "Invalid GitHub username format"),
});

const GITHUB_API = "https://api.github.com";

function buildHeaders(token?: string | null): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "TrackPulse-Analytics/1.0",
  };
  if (token && token.trim().length > 0) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

async function fetchJson<T>(url: string, headers: HeadersInit): Promise<T | null> {
  try {
    const res = await fetch(url, { headers, cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function fetchPaginatedUsers(
  baseUrl: string,
  headers: HeadersInit,
  maxPages = 3
): Promise<GitHubIdentity[]> {
  const out: GitHubIdentity[] = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const separator = baseUrl.includes("?") ? "&" : "?";
    const res = await fetch(
      `${baseUrl}${separator}per_page=100&page=${page}`,
      { headers, cache: "no-store" }
    );
    if (!res.ok) break;
    const chunk = (await res.json()) as Array<{
      id: number;
      login: string;
      avatar_url: string;
      html_url: string;
      type?: string;
    }>;
    if (!Array.isArray(chunk) || chunk.length === 0) break;
    for (const u of chunk) {
      out.push({
        id: u.id,
        login: u.login,
        avatar_url: u.avatar_url,
        html_url: u.html_url,
        type: u.type,
      });
    }
    if (chunk.length < 100) break;
  }
  return out;
}

function buildFallbackContributionsFromEvents(
  events: Array<{ created_at?: string; type?: string }>
): ContributionDay[] {
  const counts = new Map<string, number>();
  for (const evt of events) {
    if (!evt.created_at) continue;
    const date = evt.created_at.slice(0, 10);
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  const days: ContributionDay[] = [];
  for (let i = 364; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const count = counts.get(iso) ?? 0;
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
    days.push({ date: iso, count, level });
  }
  return days;
}

async function fetchPublicContributions(
  username: string
): Promise<ContributionDay[] | null> {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      contributions?: Array<{ date: string; count: number; level: number }>;
    };
    if (!Array.isArray(data.contributions) || data.contributions.length === 0) {
      return null;
    }
    return data.contributions.slice(-365).map((c) => ({
      date: c.date,
      count: c.count,
      level: Math.min(4, Math.max(0, c.level)) as 0 | 1 | 2 | 3 | 4,
    }));
  } catch {
    return null;
  }
}

async function fetchGraphQLContributions(
  username: string,
  token: string
): Promise<ContributionDay[] | null> {
  try {
    const query = `
      query($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar {
              weeks {
                contributionDays {
                  date
                  contributionCount
                  contributionLevel
                }
              }
            }
          }
        }
      }
    `;
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        ...buildHeaders(token),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, variables: { login: username } }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: {
        user?: {
          contributionsCollection?: {
            contributionCalendar?: {
              weeks?: Array<{
                contributionDays: Array<{
                  date: string;
                  contributionCount: number;
                  contributionLevel: string;
                }>;
              }>;
            };
          };
        };
      };
    };
    const weeks =
      json.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
    if (!weeks) return null;
    const levelMap: Record<string, 0 | 1 | 2 | 3 | 4> = {
      NONE: 0,
      FIRST_QUARTILE: 1,
      SECOND_QUARTILE: 2,
      THIRD_QUARTILE: 3,
      FOURTH_QUARTILE: 4,
    };
    const out: ContributionDay[] = [];
    for (const w of weeks) {
      for (const d of w.contributionDays) {
        out.push({
          date: d.date,
          count: d.contributionCount,
          level: levelMap[d.contributionLevel] ?? 0,
        });
      }
    }
    return out.slice(-365);
  } catch {
    return null;
  }
}

async function fetchRepoTraffic(
  owner: string,
  repoName: string,
  headers: HeadersInit
): Promise<RepoTraffic | null> {
  const [viewsRes, clonesRes, refsRes, pathsRes] = await Promise.all([
    fetchJson<{
      views?: Array<{ timestamp: string; count: number; uniques: number }>;
    }>(`${GITHUB_API}/repos/${owner}/${repoName}/traffic/views`, headers),
    fetchJson<{
      clones?: Array<{ timestamp: string; count: number; uniques: number }>;
    }>(`${GITHUB_API}/repos/${owner}/${repoName}/traffic/clones`, headers),
    fetchJson<ReferrerItem[]>(
      `${GITHUB_API}/repos/${owner}/${repoName}/traffic/popular/referrers`,
      headers
    ),
    fetchJson<PopularPathItem[]>(
      `${GITHUB_API}/repos/${owner}/${repoName}/traffic/popular/paths`,
      headers
    ),
  ]);

  if (!viewsRes && !clonesRes) return null;

  const map = new Map<string, TrafficPoint>();
  for (const v of viewsRes?.views ?? []) {
    const date = v.timestamp.slice(0, 10);
    map.set(date, {
      date,
      views: v.count,
      uniqueViews: v.uniques,
      clones: 0,
      uniqueClones: 0,
    });
  }
  for (const c of clonesRes?.clones ?? []) {
    const date = c.timestamp.slice(0, 10);
    const existing = map.get(date) ?? {
      date,
      views: 0,
      uniqueViews: 0,
      clones: 0,
      uniqueClones: 0,
    };
    existing.clones = c.count;
    existing.uniqueClones = c.uniques;
    map.set(date, existing);
  }

  return {
    repoName,
    daily: Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date)),
    referrers: Array.isArray(refsRes) ? refsRes : [],
    popularPaths: Array.isArray(pathsRes) ? pathsRes : [],
  };
}

export async function GET(req: NextRequest) {
  const rawUsername = req.nextUrl.searchParams.get("username") ?? "";
  const parsed = querySchema.safeParse({ username: rawUsername });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid GitHub username (letters, numbers, hyphens)." },
      { status: 400 }
    );
  }

  const username = parsed.data.username;
  const userToken = req.headers.get("x-github-token")?.trim() || null;
  const effectiveToken = userToken || process.env.GITHUB_TOKEN || null;
  const headers = buildHeaders(effectiveToken);

  const profileRes = await fetch(
    `${GITHUB_API}/users/${encodeURIComponent(username)}`,
    { headers, cache: "no-store" }
  );

  if (profileRes.status === 404) {
    return NextResponse.json(
      { error: `GitHub user "${username}" was not found.` },
      { status: 404 }
    );
  }
  if (profileRes.status === 403 || profileRes.status === 429) {
    const remaining = profileRes.headers.get("x-ratelimit-remaining");
    return NextResponse.json(
      {
        error:
          remaining === "0"
            ? "GitHub API rate limit reached. Add a personal access token in Settings to lift the limit to 5,000 req/hr."
            : "GitHub API refused the request. Check your token or try again shortly.",
      },
      { status: 429 }
    );
  }
  if (!profileRes.ok) {
    return NextResponse.json(
      { error: `GitHub API returned status ${profileRes.status}.` },
      { status: 502 }
    );
  }

  const profile = (await profileRes.json()) as UserProfile;

  const [reposRaw, followers, following, eventsRaw, contributionsGql, contributionsPub] =
    await Promise.all([
      fetchJson<
        Array<{
          id: number;
          name: string;
          full_name: string;
          description: string | null;
          html_url: string;
          homepage: string | null;
          language: string | null;
          stargazers_count: number;
          forks_count: number;
          watchers_count: number;
          open_issues_count: number;
          size: number;
          topics?: string[];
          license?: { spdx_id?: string; name?: string } | null;
          private: boolean;
          fork: boolean;
          archived: boolean;
          default_branch: string;
          pushed_at: string;
          created_at: string;
          updated_at: string;
          has_wiki?: boolean;
          has_issues?: boolean;
          has_pages?: boolean;
        }>
      >(
        `${GITHUB_API}/users/${encodeURIComponent(profile.login)}/repos?per_page=100&sort=updated`,
        headers
      ),
      fetchPaginatedUsers(
        `${GITHUB_API}/users/${encodeURIComponent(profile.login)}/followers`,
        headers,
        3
      ),
      fetchPaginatedUsers(
        `${GITHUB_API}/users/${encodeURIComponent(profile.login)}/following`,
        headers,
        3
      ),
      fetchJson<Array<{ created_at?: string; type?: string }>>(
        `${GITHUB_API}/users/${encodeURIComponent(profile.login)}/events/public?per_page=100`,
        headers
      ),
      effectiveToken
        ? fetchGraphQLContributions(profile.login, effectiveToken)
        : Promise.resolve(null),
      fetchPublicContributions(profile.login),
    ]);

  const repos: RepoSummary[] = (reposRaw ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    full_name: r.full_name,
    description: r.description,
    html_url: r.html_url,
    homepage: r.homepage,
    language: r.language,
    stargazers_count: r.stargazers_count,
    forks_count: r.forks_count,
    watchers_count: r.watchers_count,
    open_issues_count: r.open_issues_count,
    size: r.size,
    topics: Array.isArray(r.topics) ? r.topics : [],
    license:
      r.license?.spdx_id && r.license.spdx_id !== "NOASSERTION"
        ? r.license.spdx_id
        : r.license?.name ?? null,
    private: r.private,
    fork: r.fork,
    archived: r.archived,
    default_branch: r.default_branch,
    pushed_at: r.pushed_at,
    created_at: r.created_at,
    updated_at: r.updated_at,
    has_wiki: r.has_wiki,
    has_issues: r.has_issues,
    has_pages: r.has_pages,
  }));

  // Fetch open issues/PRs via Search API (works without token too, small quota)
  const attention: AttentionItem[] = [];
  const topRepos = [...repos]
    .filter((r) => !r.archived && r.open_issues_count > 0)
    .sort((a, b) => b.open_issues_count - a.open_issues_count)
    .slice(0, 4);

  await Promise.all(
    topRepos.map(async (repo) => {
      const issues = await fetchJson<
        Array<{
          id: number;
          number: number;
          title: string;
          html_url: string;
          pull_request?: object;
          state: string;
          user?: { login: string; avatar_url: string };
          labels?: Array<{ name?: string; color?: string }>;
          comments: number;
          created_at: string;
          updated_at: string;
        }>
      >(
        `${GITHUB_API}/repos/${repo.full_name}/issues?state=open&per_page=5&sort=updated`,
        headers
      );
      if (!Array.isArray(issues)) return;
      for (const item of issues) {
        attention.push({
          id: item.id,
          number: item.number,
          title: item.title,
          repo: repo.name,
          html_url: item.html_url,
          kind: item.pull_request ? "pr" : "issue",
          state: "open",
          author: item.user?.login ?? "unknown",
          authorAvatar: item.user?.avatar_url ?? "",
          labels: (item.labels ?? [])
            .filter((l) => Boolean(l.name))
            .map((l) => ({
              name: l.name as string,
              color: l.color ?? "64748b",
            })),
          comments: item.comments,
          created_at: item.created_at,
          updated_at: item.updated_at,
        });
      }
    })
  );

  // Real GitHub traffic (only available when user passes a PAT with repo/push scope)
  const trafficByRepo: Record<string, RepoTraffic> = {};
  if (userToken) {
    const ownedTop = [...repos]
      .filter((r) => !r.fork && !r.archived)
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 8);
    await Promise.all(
      ownedTop.map(async (repo) => {
        const traffic = await fetchRepoTraffic(profile.login, repo.name, headers);
        if (traffic) trafficByRepo[repo.name] = traffic;
      })
    );
  }

  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const nowIso = new Date().toISOString();
  const today = nowIso.slice(0, 10);
  const contributions =
    contributionsGql ??
    contributionsPub ??
    buildFallbackContributionsFromEvents(eventsRaw ?? []);

  const snapshot: ProfileSnapshot = {
    id: `snap-${profile.id}-${Date.now()}`,
    capturedAt: nowIso,
    profile,
    followers,
    following,
    repos,
    trafficByRepo,
    attention: attention.sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at)
    ),
    contributions,
    starHistory: [{ date: today, totalStars }],
    events: [],
    source: "live",
    tokenAuthenticated: Boolean(userToken),
  };

  return NextResponse.json({
    snapshot,
    rateLimitRemaining: profileRes.headers.get("x-ratelimit-remaining"),
    hasTrafficData: Object.keys(trafficByRepo).length > 0,
  });
}
