"use client";

import React, { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  GitFork,
  Globe,
  Scale,
  Star,
  Tag,
  XCircle,
} from "lucide-react";
import { useTrackPulse } from "@/components/trackpulse-provider";
import { Badge, EmptyState } from "@/components/ui/badge";
import { TrafficChart } from "@/components/charts/traffic-chart";
import { GrowthChart } from "@/components/charts/growth-chart";
import { LanguageChart } from "@/components/charts/language-chart";
import { evaluateRepoHealth } from "@/lib/health";
import {
  formatCompact,
  formatFullDate,
  getLanguageColor,
} from "@/lib/format";

interface LiveRepoDetails {
  languages: Record<string, number>;
  releases: Array<{
    id: number;
    tag_name: string;
    name: string | null;
    published_at: string;
    html_url: string;
  }>;
  starTimeline: Array<{ date: string; stars: number }>;
}

export default function RepoDetailPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = use(params);
  const decodedName = decodeURIComponent(name);
  const { snapshot, isDemo, tokenValue } = useTrackPulse();
  const [live, setLive] = useState<LiveRepoDetails | null>(null);

  const repo = useMemo(
    () => snapshot.repos.find((r) => r.name === decodedName),
    [snapshot.repos, decodedName]
  );

  useEffect(() => {
    if (!repo || isDemo) return;
    let active = true;
    const headers: HeadersInit = {};
    if (tokenValue) headers["x-github-token"] = tokenValue;

    fetch(
      `/api/github/repo?owner=${encodeURIComponent(snapshot.profile.login)}&repo=${encodeURIComponent(repo.name)}`,
      { headers }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LiveRepoDetails | null) => {
        if (active && data) setLive(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [repo, isDemo, snapshot.profile.login, tokenValue]);

  if (!repo) {
    return (
      <EmptyState
        icon={<Star className="h-5 w-5" />}
        title="Repository not found"
        description={`"${decodedName}" is not present in the current snapshot for @${snapshot.profile.login}.`}
        action={
          <Link
            href="/dashboard/repositories"
            className="inline-flex items-center gap-1.5 rounded-xl bg-pulse px-4 py-2 text-xs font-semibold text-canvas"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to repositories
          </Link>
        }
      />
    );
  }

  const health = evaluateRepoHealth(repo);
  const traffic = snapshot.trafficByRepo[repo.name];

  const langData = useMemo(() => {
    if (live && Object.keys(live.languages).length > 0) {
      return Object.entries(live.languages)
        .map(([k, v]) => ({ name: k, value: v, color: getLanguageColor(k) }))
        .sort((a, b) => b.value - a.value);
    }
    if (repo.language) {
      return [
        {
          name: repo.language,
          value: Math.max(1, repo.size),
          color: getLanguageColor(repo.language),
        },
      ];
    }
    return [];
  }, [live, repo.language, repo.size]);

  const starData =
    live && live.starTimeline.length > 0
      ? live.starTimeline.map((p) => ({ date: p.date, stars: p.stars }))
      : snapshot.starHistory.map((p, idx) => ({
          date: p.date,
          stars: Math.max(
            0,
            Math.round(
              repo.stargazers_count *
                (0.55 + (0.45 * (idx + 1)) / Math.max(1, snapshot.starHistory.length))
            )
          ),
        }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Link
            href="/dashboard/repositories"
            className="inline-flex w-fit items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-pulse"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Repositories
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-2xl font-bold text-ink sm:text-3xl">
              {repo.name}
            </h1>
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
              Health {health.grade} · {health.score}/100
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-ink-muted">
            {repo.description ?? "No description provided."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {repo.homepage && (
            <a
              href={repo.homepage}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-pulse/40"
            >
              <Globe className="h-3.5 w-3.5 text-signal" />
              Live Site
            </a>
          )}
          <a
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-pulse px-3.5 py-2 text-xs font-semibold text-canvas hover:opacity-90"
          >
            View on GitHub
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Stars", value: formatCompact(repo.stargazers_count), icon: Star },
          { label: "Forks", value: formatCompact(repo.forks_count), icon: GitFork },
          { label: "License", value: repo.license ?? "Missing", icon: Scale },
          { label: "Branch", value: repo.default_branch, icon: Tag },
        ].map((st) => {
          const Icon = st.icon;
          return (
            <div key={st.label} className="surface-card p-4">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>{st.label}</span>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="mt-1.5 font-mono text-xl font-bold text-ink tabular-nums">
                {st.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="surface-card flex flex-col gap-3 p-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Daily Traffic &amp; Clones
            </h2>
            <p className="text-xs text-ink-muted">
              Preserved beyond GitHub&apos;s 14-day window
            </p>
          </div>
          <TrafficChart data={traffic?.daily ?? []} height={240} />
        </div>

        <div className="surface-card flex flex-col gap-3 p-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Star Growth History
            </h2>
            <p className="text-xs text-ink-muted">
              {live?.starTimeline?.length
                ? "Timestamped stargazer curve (first 100 stars)"
                : "Estimated from snapshot trend"}
            </p>
          </div>
          <GrowthChart
            data={starData}
            dataKey="stars"
            label="Stars"
            color="#f59e0b"
            height={240}
          />
        </div>
      </div>

      {/* Referrers & Popular paths */}
      {traffic && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="surface-card p-5">
            <h2 className="font-display text-lg font-semibold text-ink">
              Top Referrers
            </h2>
            <ul className="mt-3 flex flex-col gap-2">
              {traffic.referrers.map((ref) => (
                <li
                  key={ref.referrer}
                  className="flex items-center justify-between rounded-lg border border-line/70 bg-surface-elevated/40 px-3 py-2 font-mono text-xs"
                >
                  <span className="text-ink">{ref.referrer}</span>
                  <span className="text-ink-muted tabular-nums">
                    {ref.count} views · {ref.uniques} unique
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-card p-5">
            <h2 className="font-display text-lg font-semibold text-ink">
              Popular Pages
            </h2>
            <ul className="mt-3 flex flex-col gap-2">
              {traffic.popularPaths.map((p) => (
                <li
                  key={p.path}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line/70 bg-surface-elevated/40 px-3 py-2 font-mono text-xs"
                >
                  <span className="truncate text-ink">{p.path}</span>
                  <span className="shrink-0 text-ink-muted tabular-nums">
                    {p.count} · {p.uniques} uniq
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Languages & Health checklist */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="surface-card flex flex-col gap-3 p-5">
          <h2 className="font-display text-lg font-semibold text-ink">
            Languages Breakdown
          </h2>
          <LanguageChart data={langData} />
        </div>

        <div className="surface-card flex flex-col gap-3 p-5">
          <h2 className="font-display text-lg font-semibold text-ink">
            Upkeep Checklist
          </h2>
          <ul className="flex flex-col gap-2.5">
            {health.checks.map((c) => (
              <li
                key={c.key}
                className="flex items-start gap-2.5 rounded-xl border border-line/70 bg-surface-elevated/40 px-3.5 py-2.5 text-xs"
              >
                {c.passed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-pulse" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-loss" />
                )}
                <div>
                  <p className="font-semibold text-ink">{c.label}</p>
                  <p className="text-ink-muted">{c.hint}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Releases if available */}
      {live && live.releases.length > 0 && (
        <div className="surface-card p-5">
          <h2 className="font-display text-lg font-semibold text-ink">
            Recent Releases
          </h2>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {live.releases.map((rel) => (
              <li key={rel.id}>
                <a
                  href={rel.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col gap-1 rounded-xl border border-line bg-surface-elevated/40 p-3.5 hover:border-pulse/40"
                >
                  <span className="font-mono text-sm font-semibold text-pulse">
                    {rel.tag_name}
                  </span>
                  <span className="truncate text-xs text-ink">
                    {rel.name ?? rel.tag_name}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {formatFullDate(rel.published_at)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
