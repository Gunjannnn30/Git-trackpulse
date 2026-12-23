import type { ProfileSnapshot } from "./types";
import { calculateStreaks } from "./snapshot-engine";
import { evaluateRepoHealth } from "./health";

export interface DeveloperArchetype {
  title: string;
  tagline: string;
  accent: string;
  metrics: {
    label: string;
    score: number; // 0..100 percentile-style score
    raw: string;
  }[];
  rankLabel: string;
}

export function computeArchetype(snapshot: ProfileSnapshot): DeveloperArchetype {
  const totalStars = snapshot.repos.reduce((s, r) => s + r.stargazers_count, 0);
  const totalForks = snapshot.repos.reduce((s, r) => s + r.forks_count, 0);
  const followers = snapshot.profile.followers;
  const repoCount = snapshot.repos.length;
  const streak = calculateStreaks(snapshot.contributions);
  const avgHealth = repoCount
    ? Math.round(
        snapshot.repos.reduce((s, r) => s + evaluateRepoHealth(r).score, 0) /
          repoCount
      )
    : 0;
  const uniqueLanguages = new Set(
    snapshot.repos.map((r) => r.language).filter(Boolean)
  ).size;

  const impactScore = Math.min(100, Math.round(Math.log10(totalStars + 2) * 32));
  const consistencyScore = Math.min(
    100,
    Math.round((streak.longest / 60) * 60 + (streak.activeDays / 200) * 40)
  );
  const communityScore = Math.min(
    100,
    Math.round(Math.log10(followers + totalForks + 2) * 34)
  );
  const polyglotScore = Math.min(100, Math.round((uniqueLanguages / 8) * 100));
  const craftScore = avgHealth;

  const composite = Math.round(
    impactScore * 0.25 +
      consistencyScore * 0.25 +
      communityScore * 0.2 +
      craftScore * 0.2 +
      polyglotScore * 0.1
  );

  let title = "Precision Builder";
  let tagline = "Turns focused commits into reliable, maintainable software.";
  let accent = "#10b981";

  if (impactScore >= 75 && communityScore >= 70) {
    title = "Open-Source Catalyst";
    tagline = "Ships high-leverage work that attracts contributors and stars.";
    accent = "#06b6d4";
  } else if (consistencyScore >= 75) {
    title = "Momentum Architect";
    tagline = "Relentless shipping rhythm with streaks that compound over time.";
    accent = "#10b981";
  } else if (polyglotScore >= 75) {
    title = "Systems Polyglot";
    tagline = "Moves fluidly across stacks, runtimes, and infrastructure layers.";
    accent = "#f59e0b";
  } else if (craftScore >= 80) {
    title = "Repository Steward";
    tagline = "Clean docs, crisp hygiene, and disciplined upkeep across repos.";
    accent = "#38bdf8";
  }

  let rankLabel = "Tier IV · Rising";
  if (composite >= 82) rankLabel = "Tier S · Signal Leader";
  else if (composite >= 68) rankLabel = "Tier I · High Velocity";
  else if (composite >= 52) rankLabel = "Tier II · Consistent Shipper";
  else if (composite >= 36) rankLabel = "Tier III · Active Creator";

  return {
    title,
    tagline,
    accent,
    rankLabel,
    metrics: [
      { label: "Impact", score: impactScore, raw: `${totalStars} stars` },
      {
        label: "Consistency",
        score: consistencyScore,
        raw: `${streak.longest}d best streak`,
      },
      { label: "Audience", score: communityScore, raw: `${followers} followers` },
      { label: "Craft & Hygiene", score: craftScore, raw: `${avgHealth}/100 avg` },
      {
        label: "Stack Breadth",
        score: polyglotScore,
        raw: `${uniqueLanguages} languages`,
      },
    ],
  };
}
