import { daysSince } from "./format";
import type { RepoHealth, RepoSummary } from "./types";

export function evaluateRepoHealth(repo: RepoSummary): RepoHealth {
  const daysInactive = daysSince(repo.pushed_at);

  const checks = [
    {
      key: "description",
      label: "Description",
      passed: Boolean(repo.description && repo.description.trim().length >= 12),
      hint: "Add a clear summary of what the repository solves.",
    },
    {
      key: "license",
      label: "License",
      passed: Boolean(repo.license),
      hint: "Include an open-source license file (e.g., MIT, Apache-2.0).",
    },
    {
      key: "topics",
      label: "Topics",
      passed: repo.topics.length >= 2,
      hint: "Tag at least 2 discovery topics for GitHub search.",
    },
    {
      key: "homepage",
      label: "Live URL",
      passed: Boolean(repo.homepage && repo.homepage.trim().length > 0),
      hint: "Link a live deployment, demo, or docs site.",
    },
    {
      key: "activity",
      label: "Recent activity",
      passed: daysInactive <= 90,
      hint: `Last pushed ${daysInactive} days ago. Aim to maintain within 90 days.`,
    },
    {
      key: "issues",
      label: "Issue hygiene",
      passed: repo.open_issues_count <= 15,
      hint: "Keep open issues triaged under 15.",
    },
  ];

  const weights = [18, 18, 16, 14, 22, 12];
  const score = checks.reduce(
    (sum, item, idx) => sum + (item.passed ? weights[idx] : 0),
    0
  );

  let grade: RepoHealth["grade"] = "D";
  if (score >= 86) grade = "A";
  else if (score >= 68) grade = "B";
  else if (score >= 48) grade = "C";

  return { score, grade, checks };
}
