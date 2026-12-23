"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  GitPullRequest,
  MessageSquare,
} from "lucide-react";
import { useTrackPulse } from "@/components/trackpulse-provider";
import { Badge, EmptyState } from "@/components/ui/badge";
import { evaluateRepoHealth } from "@/lib/health";
import { daysSince, formatRelativeTime } from "@/lib/format";

export default function AttentionPage() {
  const { snapshot } = useTrackPulse();
  const [filter, setFilter] = useState<"all" | "issue" | "pr">("all");

  const items = useMemo(() => {
    return snapshot.attention.filter(
      (i) => filter === "all" || i.kind === filter
    );
  }, [snapshot.attention, filter]);

  const upkeepTargets = useMemo(() => {
    return snapshot.repos
      .map((r) => ({ repo: r, health: evaluateRepoHealth(r) }))
      .filter((entry) => entry.health.score < 86)
      .sort((a, b) => a.health.score - b.health.score)
      .slice(0, 6);
  }, [snapshot.repos]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Needs Attention
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Open issues and pull requests waiting across your active repositories,
          plus prioritized upkeep recommendations.
        </p>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: `All (${snapshot.attention.length})` },
            {
              key: "issue",
              label: `Issues (${snapshot.attention.filter((i) => i.kind === "issue").length})`,
            },
            {
              key: "pr",
              label: `Pull Requests (${snapshot.attention.filter((i) => i.kind === "pr").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filter === tab.key
                ? "border-pulse/40 bg-pulse/12 text-pulse"
                : "border-line bg-surface text-ink-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-5 w-5 text-pulse" />}
          title="Inbox zero"
          description="No open issues or pull requests match the current filter across your tracked repositories."
        />
      ) : (
        <div className="surface-card overflow-hidden">
          <ul className="divide-y divide-line/60">
            {items.map((item) => {
              const age = daysSince(item.created_at);
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-elevated/40"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    {item.kind === "pr" ? (
                      <GitPullRequest className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={item.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-semibold text-ink hover:text-pulse"
                        >
                          {item.title}
                        </a>
                        {age >= 10 && <Badge tone="loss">{age}d old</Badge>}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-ink-muted">
                        <Link
                          href={`/dashboard/repositories/${encodeURIComponent(item.repo)}`}
                          className="text-pulse hover:underline"
                        >
                          {item.repo}#{item.number}
                        </Link>
                        <span>by @{item.author}</span>
                        <span>updated {formatRelativeTime(item.updated_at)}</span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          {item.comments}
                        </span>
                      </div>
                      {item.labels.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.labels.map((label) => (
                            <span
                              key={label.name}
                              className="rounded-full border border-line bg-surface-elevated/60 px-2 py-0.5 font-mono text-[10px] text-ink-muted"
                            >
                              {label.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <a
                    href={item.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-ink-muted hover:border-pulse/40 hover:text-ink"
                  >
                    Open
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Upkeep targets */}
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Upkeep Checklist
          </h2>
          <p className="text-xs text-ink-muted">
            Repositories with quick wins to raise discoverability and health score
          </p>
        </div>

        {upkeepTargets.length === 0 ? (
          <div className="surface-card p-5 text-sm text-pulse">
            Every repository scored Grade A (86+). Outstanding hygiene!
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {upkeepTargets.map(({ repo, health }) => {
              const missing = health.checks.filter((c) => !c.passed);
              return (
                <Link
                  key={repo.id}
                  href={`/dashboard/repositories/${encodeURIComponent(repo.name)}`}
                  className="surface-card flex flex-col gap-2.5 p-4 transition-colors hover:border-pulse/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-ink">
                      {repo.name}
                    </span>
                    <Badge tone={health.grade === "B" ? "signal" : health.grade === "C" ? "warn" : "loss"}>
                      {health.grade} · {health.score}/100
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {missing.map((m) => (
                      <span
                        key={m.key}
                        className="rounded-md border border-loss/25 bg-loss/10 px-2 py-0.5 font-mono text-[11px] text-loss"
                      >
                        Missing: {m.label}
                      </span>
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
