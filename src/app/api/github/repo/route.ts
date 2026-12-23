import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const repoSchema = z.object({
  owner: z
    .string()
    .trim()
    .min(1)
    .max(39)
    .regex(/^[a-zA-Z0-9-]+$/),
  repo: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-zA-Z0-9._-]+$/),
});

const GITHUB_API = "https://api.github.com";

export async function GET(req: NextRequest) {
  const parsed = repoSchema.safeParse({
    owner: req.nextUrl.searchParams.get("owner") ?? "",
    repo: req.nextUrl.searchParams.get("repo") ?? "",
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid owner or repository name." },
      { status: 400 }
    );
  }

  const { owner, repo } = parsed.data;
  const userToken = req.headers.get("x-github-token")?.trim() || null;
  const token = userToken || process.env.GITHUB_TOKEN || null;

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "TrackPulse-Analytics/1.0",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const safeJson = async <T,>(url: string, extraAccept?: string): Promise<T | null> => {
    try {
      const res = await fetch(url, {
        headers: extraAccept ? { ...headers, Accept: extraAccept } : headers,
        cache: "no-store",
      });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    }
  };

  const base = `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  const [details, languages, releases, issues, stargazers] = await Promise.all([
    safeJson<Record<string, unknown>>(base),
    safeJson<Record<string, number>>(`${base}/languages`),
    safeJson<
      Array<{
        id: number;
        tag_name: string;
        name: string | null;
        published_at: string;
        html_url: string;
        prerelease: boolean;
      }>
    >(`${base}/releases?per_page=8`),
    safeJson<
      Array<{
        id: number;
        number: number;
        title: string;
        html_url: string;
        pull_request?: object;
        user?: { login: string; avatar_url: string };
        comments: number;
        created_at: string;
        updated_at: string;
      }>
    >(`${base}/issues?state=open&per_page=10&sort=updated`),
    safeJson<
      Array<{
        starred_at: string;
        user?: { login: string; avatar_url: string };
      }>
    >(
      `${base}/stargazers?per_page=100`,
      "application/vnd.github.star+json"
    ),
  ]);

  if (!details) {
    return NextResponse.json(
      { error: "Repository not found or rate limited." },
      { status: 404 }
    );
  }

  // Build cumulative star curve from timestamped stargazers when available
  const starCurveMap = new Map<string, number>();
  if (Array.isArray(stargazers)) {
    const sorted = [...stargazers].sort((a, b) =>
      a.starred_at.localeCompare(b.starred_at)
    );
    sorted.forEach((s, idx) => {
      const date = s.starred_at.slice(0, 10);
      starCurveMap.set(date, idx + 1);
    });
  }
  const starTimeline = Array.from(starCurveMap.entries()).map(([date, stars]) => ({
    date,
    stars,
  }));

  return NextResponse.json({
    details,
    languages: languages ?? {},
    releases: Array.isArray(releases) ? releases : [],
    issues: Array.isArray(issues) ? issues : [],
    starTimeline,
  });
}
