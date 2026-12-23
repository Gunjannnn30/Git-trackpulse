"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ExternalLink,
  GitFork,
  Scale,
  Search,
  Star,
} from "lucide-react";
import { useTrackPulse } from "@/components/trackpulse-provider";
import { Badge, EmptyState } from "@/components/ui/badge";
import { evaluateRepoHealth } from "@/lib/health";
import {
  formatCompact,
  formatRelativeTime,
  getLanguageColor,
} from "@/lib/format";

type SortKey = "stars" | "forks" | "updated" | "health";

export default function RepositoriesPage() {
  const { snapshot } = useTrackPulse();
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("all");
  const [sortBy, setSortBy] = useState<SortKey>("stars");

  const languages = useMemo(() => {
    const set = new Set<string>();
    for (const r of snapshot.repos) {
      if (r.language) set.add(r.language);
    }
    return ["all", ...Array.from(set).sort()];
  }, [snapshot.repos]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return snapshot.repos
      .filter((r) => {
        if (language !== "all" && r.language !== language) return false;
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          (r.description?.toLowerCase().includes(q) ?? false) ||
          r.topics.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === "stars") return b.stargazers_count - a.stargazers_count;
        if (sortBy === "forks") return b.forks_count - a.forks_count;
        if (sortBy === "health") {
          return evaluateRepoHealth(b).score - evaluateRepoHealth(a).score;
        }
        return b.pushed_at.localeCompare(a.pushed_at);
      });
  }, [snapshot.repos, query, language, sortBy]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Repositories Explorer
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Upkeep health scoring, license checks, and traffic deep dives across{" "}
          {snapshot.repos.length} repositories.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search repos or topics…"
            aria-label="Search repositories"
            className="w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 font-mono text-xs text-ink placeholder:text-ink-muted focus:border-pulse focus:outline-none focus:ring-2 focus:ring-pulse/20"
          />
        </div>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label="Filter by language"
          className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-ink focus:border-pulse focus:outline-none"
        >
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang === "all" ? "All languages" : lang}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortKey)}
          aria-label="Sort repositories"
          className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-ink focus:border-pulse focus:outline-none"
        >
          <option value="stars">Sort: Most stars</option>
          <option value="forks">Sort: Most forks</option>
          <option value="health">Sort: Health score</option>
          <option value="updated">Sort: Recently pushed</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title="No matching repositories"
          description="Try broadening your search term or resetting the language filter."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((repo) => {
            const health = evaluateRepoHealth(repo);
            return (
              <article
                key={repo.id}
                className="surface-card group flex flex-col justify-between gap-4 p-5 transition-colors hover:border-pulse/40"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/dashboard/repositories/${encodeURIComponent(repo.name)}`}
                      className="font-mono text-base font-bold text-ink group-hover:text-pulse"
                    >
                      {repo.name}
                    </Link>
                    <Badge
                      tone={
                        health.grade === "A"
                          ? "pulse"
                          : health.grade === "B"
                          ? "signal"
                          : health.grade === "C"
                          ? "warn"
                          : "loss"
                      }
                    >
                      {health.grade} · {health.score}
                    </Badge>
                  </div>
                  <p className="line-clamp-2 text-sm text-ink-muted">
                    {repo.description ?? "No description provided."}
                  </p>
                  {repo.topics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {repo.topics.slice(0, 4).map((topic) => (
                        <span
                          key={topic}
                          className="rounded-md border border-line bg-surface-elevated/60 px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5 text-xs text-ink-muted">
                  <div className="flex flex-wrap items-center gap-3.5 font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: getLanguageColor(repo.language),
                        }}
                      />
                      {repo.language ?? "N/A"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-ink">
                      <Star className="h-3.5 w-3.5 text-warn" />
                      {formatCompact(repo.stargazers_count)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3.5 w-3.5" />
                      {formatCompact(repo.forks_count)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {repo.open_issues_count}
                    </span>
                    {repo.license && (
                      <span className="inline-flex items-center gap-1">
                        <Scale className="h-3.5 w-3.5" />
                        {repo.license}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px]">
                      {formatRelativeTime(repo.pushed_at)}
                    </span>
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${repo.name} on GitHub`}
                      className="rounded-lg border border-line p-1 text-ink-muted hover:text-ink"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
