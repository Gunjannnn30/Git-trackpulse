export type TimeRange = "7d" | "30d" | "90d" | "all";

export interface GitHubIdentity {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  type?: string;
}

export interface UserProfile {
  id: number;
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  company: string | null;
  location: string | null;
  blog: string | null;
  twitter_username: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface RepoSummary {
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
  topics: string[];
  license: string | null;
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
  has_readme?: boolean;
}

export interface TrafficPoint {
  date: string; // YYYY-MM-DD
  views: number;
  uniqueViews: number;
  clones: number;
  uniqueClones: number;
}

export interface ReferrerItem {
  referrer: string;
  count: number;
  uniques: number;
}

export interface PopularPathItem {
  path: string;
  title: string;
  count: number;
  uniques: number;
}

export interface RepoTraffic {
  repoName: string;
  daily: TrafficPoint[];
  referrers: ReferrerItem[];
  popularPaths: PopularPathItem[];
}

export interface AttentionItem {
  id: number;
  number: number;
  title: string;
  repo: string;
  html_url: string;
  kind: "issue" | "pr";
  state: "open";
  author: string;
  authorAvatar: string;
  labels: { name: string; color: string }[];
  comments: number;
  created_at: string;
  updated_at: string;
}

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface AudienceEvent {
  id: string;
  timestamp: string;
  type:
    | "followed"
    | "unfollowed"
    | "renamed"
    | "started_following"
    | "stopped_following"
    | "star_delta";
  userId?: number;
  login: string;
  previousLogin?: string;
  avatar_url?: string;
  html_url?: string;
  delta?: number;
  repoName?: string;
}

export interface ProfileSnapshot {
  id: string;
  capturedAt: string;
  profile: UserProfile;
  followers: GitHubIdentity[];
  following: GitHubIdentity[];
  repos: RepoSummary[];
  trafficByRepo: Record<string, RepoTraffic>;
  attention: AttentionItem[];
  contributions: ContributionDay[];
  starHistory: { date: string; totalStars: number }[];
  events: AudienceEvent[];
  source: "live" | "demo";
  tokenAuthenticated: boolean;
}

export interface StoredWorkspace {
  username: string;
  snapshots: ProfileSnapshot[];
  lastSyncedAt: string;
}

export interface AudienceSegments {
  followers: GitHubIdentity[];
  following: GitHubIdentity[];
  mutuals: GitHubIdentity[];
  fans: GitHubIdentity[]; // follow you, you don't follow back
  notFollowingBack: GitHubIdentity[]; // you follow, they don't follow back
  events: AudienceEvent[];
  renamedEvents: AudienceEvent[];
}

export interface RepoHealth {
  score: number; // 0..100
  grade: "A" | "B" | "C" | "D";
  checks: {
    key: string;
    label: string;
    passed: boolean;
    hint: string;
  }[];
}
