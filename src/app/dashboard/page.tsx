"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  Flame,
  GitFork,
  ShieldCheck,
  Star,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import { useTrackPulse } from "@/components/trackpulse-provider";
import { KpiCard } from "@/components/ui/kpi-card";
import { Badge } from "@/components/ui/badge";
import { TrafficChart } from "@/components/charts/traffic-chart";
import { GrowthChart } from "@/components/charts/growth-chart";
import { LanguageChart } from "@/components/charts/language-chart";
import {
  aggregateDailyTraffic,
  calculateStreaks,
} from "@/lib/snapshot-engine";
import { evaluateRepoHealth } from "@/lib/health";
import {
  formatCompact,
  formatPercentDelta,
  formatRelativeTime,
  getLanguageColor,
} from "@/lib/format";

function sliceRange<T extends { date: string }>(
  items: T[],
  range: "7d" | "30d" | "90d" | "all"
): T[] {
  if (range === "all") return items;
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  return items.slice(-days);
}

export default function DashboardOverviewPage() {
  const { snapshot, allEvents, timeRange } = useTrackPulse();

  const dailyTrafficAll = useMemo(
    () => aggregateDailyTraffic(snapshot.trafficByRepo),
    [snapshot.trafficByRepo]
  );

  const visibleTraffic = useMemo(
    () => sliceRange(dailyTrafficAll, timeRange),
    [dailyTrafficAll, timeRange]
  );

  const previousTraffic = useMemo(() => {
    if (timeRange === "all") return [];
    const days = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90;
    const end = Math.max(0, dailyTrafficAll.length - days);
    const start = Math.max(0, end - days);
    return dailyTrafficAll.slice(start, end);
  }, [dailyTrafficAll, timeRange]);

  const totalViews = visibleTraffic.reduce((s, p) => s + p.views, 0);
  const prevViews = previousTraffic.reduce((s, p) => s + p.views, 0);
  const totalClones = visibleTraffic.reduce((s, p) => s + p.clones, 0);

  const totalStars = snapshot.repos.reduce((s, r) => s + r.stargazers_count, 0);
  const totalForks = snapshot.repos.reduce((s, r) => s + r.forks_count, 0);
  const streak = useMemo(
    () => calculateStreaks(snapshot.contributions),
    [snapshot.contributions]
  );

  const avgHealth = useMemo(() => {
    if (!snapshot.repos.length) return 0;
    return Math.round(
      snapshot.repos.reduce((s, r) => s + evaluateRepoHealth(r).score, 0) /
        snapshot.repos.length
    );
  }, [snapshot.repos]);

  const languageSlices = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of snapshot.repos) {
      const lang = r.language ?? "Other";
      counts.set(lang, (counts.get(lang) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, value]) => ({
        name,
        value,
        color: getLanguageColor(name),
      }))
      .sort((a, b) => b.value - a.value);
  }, [snapshot.repos]);

  const topRepos = useMemo(
    () =>
      [...snapshot.repos]
        .sort((a, b) => b.stargazers_count - a.stargazers_count)
        .slice(0, 6),
    [snapshot.repos]
  );

  const starData = useMemo(
    () => sliceRange(snapshot.starHistory, timeRange),
    [snapshot.starHistory, timeRange]
  );

  const recentEvents = allEvents.slice(0, 6);

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src={snapshot.profile.avatar_url}
            alt={snapshot.profile.login}
            className="h-12 w-12 rounded-2xl border border-line object-cover"
          />
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {snapshot.profile.name ?? snapshot.profile.login}
            </h1>
            <p className="font-mono text-xs text-ink-muted">
              @{snapshot.profile.login} · {snapshot.repos.length} repositories ·{" "}
              {snapshot.profile.company ?? "Independent Builder"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/pulse"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-pulse/40"
          >
            Share Pulse Card
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Followers"
          value={formatCompact(snapshot.profile.followers)}
          hint={`${snapshot.profile.following} following`}
          icon={<Users className="h-4 w-4" />}
          accent="pulse"
        />
        <KpiCard
          label="Total Stars"
          value={formatCompact(totalStars)}
          hint={`${formatCompact(totalForks)} forks across ${snapshot.repos.length} repos`}
          icon={<Star className="h-4 w-4" />}
          accent="warn"
        />
        <KpiCard
          label={`Views (${timeRange.toUpperCase()})`}
          value={dailyTrafficAll.length ? formatCompact(totalViews) : "—"}
          hint={
            dailyTrafficAll.length
              ? `${formatCompact(totalClones)} clones in range`
              : "Add PAT in Settings to unlock traffic"
          }
          delta={
            dailyTrafficAll.length && previousTraffic.length
              ? formatPercentDelta(totalViews, prevViews)
              : undefined
          }
          icon={<Eye className="h-4 w-4" />}
          accent="signal"
        />
        <KpiCard
          label="Current Streak"
          value={`${streak.current}d`}
          hint={`Longest: ${streak.longest}d · ${formatCompact(streak.total)}/yr`}
          icon={<Flame className="h-4 w-4" />}
          accent="pulse"
        />
      </section>

      {/* Main charts row */}
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="surface-card flex flex-col gap-4 p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                Repository Traffic &amp; Clones
              </h2>
              <p className="text-xs text-ink-muted">
                Aggregated daily history retained across syncs
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-pulse" />
                Views
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-signal" />
                Clones
              </span>
            </div>
          </div>
          <TrafficChart data={visibleTraffic} />
        </div>

        <div className="surface-card flex flex-col gap-4 p-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Star Trajectory
            </h2>
            <p className="text-xs text-ink-muted">
              Cumulative stars tracked per snapshot
            </p>
          </div>
          <GrowthChart
            data={starData.map((p) => ({
              date: p.date,
              totalStars: p.totalStars,
            }))}
            dataKey="totalStars"
            label="Stars"
            color="#f59e0b"
            height={280}
          />
        </div>
      </section>

      {/* Secondary grid */}
      <section className="grid gap-5 lg:grid-cols-3">
        {/* Language breakdown */}
        <div className="surface-card flex flex-col gap-4 p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                Language Portfolio
              </h2>
              <p className="text-xs text-ink-muted">
                Distribution across {snapshot.repos.length} repositories
              </p>
            </div>
            <Badge tone="pulse">
              <ShieldCheck className="h-3.5 w-3.5" />
              Avg Health {avgHealth}/100
            </Badge>
          </div>
          <LanguageChart data={languageSlices} />
        </div>

        {/* Recent audience feed */}
        <div className="surface-card flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              Recent Events
            </h2>
            <Link
              href="/dashboard/audience"
              className="font-mono text-xs text-pulse hover:underline"
            >
              View all →
            </Link>
          </div>
          {recentEvents.length === 0 ? (
            <p className="py-6 text-center text-xs text-ink-muted">
              Run a second sync later to record follow, unfollow, rename, and
              star delta events.
            </p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {recentEvents.map((evt) => (
                <li
                  key={evt.id}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-line/70 bg-surface-elevated/40 px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {evt.type === "followed" && (
                      <UserPlus className="h-3.5 w-3.5 shrink-0 text-pulse" />
                    )}
                    {evt.type === "unfollowed" && (
                      <UserMinus className="h-3.5 w-3.5 shrink-0 text-loss" />
                    )}
                    {evt.type === "renamed" && (
                      <Users className="h-3.5 w-3.5 shrink-0 text-signal" />
                    )}
                    {evt.type === "star_delta" && (
                      <Star className="h-3.5 w-3.5 shrink-0 text-warn" />
                    )}
                    <span className="truncate text-ink">
                      {evt.type === "followed" && `@${evt.login} followed`}
                      {evt.type === "unfollowed" && `@${evt.login} unfollowed`}
                      {evt.type === "renamed" &&
                        `@${evt.previousLogin} → @${evt.login}`}
                      {evt.type === "star_delta" &&
                        `${evt.delta && evt.delta > 0 ? "+" : ""}${evt.delta}★ on ${evt.repoName}`}
                      {evt.type === "started_following" &&
                        `Following @${evt.login}`}
                      {evt.type === "stopped_following" &&
                        `Unfollowed @${evt.login}`}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                    {formatRelativeTime(evt.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Top repositories table */}
      <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Top Repositories
            </h2>
            <p className="text-xs text-ink-muted">
              Click any repository for star history, referrers, and upkeep checklist
            </p>
          </div>
          <Link
            href="/dashboard/repositories"
            className="font-mono text-xs text-pulse hover:underline"
          >
            All repos →
          </Link>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Top repositories table"
          className="table-scroll"
        >
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-elevated/40 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-3">Repository</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3 text-right">Stars</th>
                <th className="px-4 py-3 text-right">Forks</th>
                <th className="px-4 py-3 text-right">Issues</th>
                <th className="px-5 py-3 text-right">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {topRepos.map((repo) => {
                const health = evaluateRepoHealth(repo);
                return (
                  <tr
                    key={repo.id}
                    className="transition-colors hover:bg-surface-elevated/40"
                  >
                    <th className="px-5 py-3.5 font-normal">
                      <Link
                        href={`/dashboard/repositories/${encodeURIComponent(repo.name)}`}
                        className="group inline-flex flex-col"
                      >
                        <span className="font-mono text-sm font-semibold text-ink group-hover:text-pulse">
                          {repo.name}
                        </span>
                        <span className="line-clamp-1 max-w-sm text-xs text-ink-muted">
                          {repo.description ?? "No description provided"}
                        </span>
                      </Link>
                    </th>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor: getLanguageColor(repo.language),
                          }}
                        />
                        {repo.language ?? "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-ink">
                      {formatCompact(repo.stargazers_count)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-ink-muted">
                      <span className="inline-flex items-center justify-end gap-1">
                        <GitFork className="h-3.5 w-3.5" />
                        {formatCompact(repo.forks_count)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-ink-muted">
                      <span className="inline-flex items-center justify-end gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {repo.open_issues_count}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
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
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
