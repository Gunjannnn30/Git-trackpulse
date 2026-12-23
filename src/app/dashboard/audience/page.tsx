"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ExternalLink,
  History,
  Search,
  Star,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useTrackPulse } from "@/components/trackpulse-provider";
import { Badge, EmptyState } from "@/components/ui/badge";
import { computeAudienceSegments } from "@/lib/snapshot-engine";
import { formatFullDate, formatRelativeTime } from "@/lib/format";
import type { GitHubIdentity } from "@/lib/types";

type TabKey =
  | "events"
  | "followers"
  | "following"
  | "mutuals"
  | "fans"
  | "notFollowingBack"
  | "renamed";

export default function AudiencePage() {
  const { snapshot, snapshots, allEvents } = useTrackPulse();
  const [tab, setTab] = useState<TabKey>("events");
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const segments = useMemo(
    () => computeAudienceSegments(snapshot, allEvents),
    [snapshot, allEvents]
  );

  const tabs: { key: TabKey; label: string; count: number }[] = [
    { key: "events", label: "Event History", count: segments.events.length },
    { key: "followers", label: "Followers", count: segments.followers.length },
    { key: "following", label: "Following", count: segments.following.length },
    { key: "mutuals", label: "Mutuals", count: segments.mutuals.length },
    { key: "fans", label: "Fans", count: segments.fans.length },
    {
      key: "notFollowingBack",
      label: "Not Following Back",
      count: segments.notFollowingBack.length,
    },
    {
      key: "renamed",
      label: "Renamed IDs",
      count: segments.renamedEvents.length,
    },
  ];

  const q = query.trim().toLowerCase();

  const visiblePeople: GitHubIdentity[] = useMemo(() => {
    const list =
      tab === "followers"
        ? segments.followers
        : tab === "following"
        ? segments.following
        : tab === "mutuals"
        ? segments.mutuals
        : tab === "fans"
        ? segments.fans
        : tab === "notFollowingBack"
        ? segments.notFollowingBack
        : [];
    if (!q) return list;
    return list.filter(
      (u) => u.login.toLowerCase().includes(q) || String(u.id).includes(q)
    );
  }, [tab, segments, q]);

  const visibleEvents = useMemo(() => {
    const source = tab === "renamed" ? segments.renamedEvents : segments.events;
    if (!q) return source;
    return source.filter(
      (e) =>
        e.login.toLowerCase().includes(q) ||
        (e.previousLogin?.toLowerCase().includes(q) ?? false) ||
        (e.repoName?.toLowerCase().includes(q) ?? false)
    );
  }, [tab, segments, q]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Audience &amp; Snapshot Diffing
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Matched by immutable numeric GitHub user ID so renamed accounts are
            never miscounted as unfollows.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-pulse/40"
        >
          <History className="h-4 w-4 text-pulse" />
          Snapshot Timeline ({snapshots.length})
        </button>
      </div>

      {/* Tabs & search */}
      <div className="flex flex-col gap-3">
        <div
          role="tablist"
          aria-label="Audience segments"
          className="flex flex-wrap gap-1.5"
        >
          {tabs.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-pulse/40 bg-pulse/12 text-pulse"
                    : "border-line bg-surface text-ink-muted hover:text-ink"
                }`}
              >
                <span>{item.label}</span>
                <span className="rounded-full bg-canvas/60 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by handle or numeric ID…"
            aria-label="Filter audience list"
            className="w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 font-mono text-xs text-ink placeholder:text-ink-muted focus:border-pulse focus:outline-none focus:ring-2 focus:ring-pulse/20"
          />
        </div>
      </div>

      {/* Events / Renamed view */}
      {tab === "events" || tab === "renamed" ? (
        visibleEvents.length === 0 ? (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title={
              tab === "renamed"
                ? "No renamed accounts detected yet"
                : "No snapshot diff events yet"
            }
            description="Every time you re-sync this GitHub profile, TrackPulse compares numeric IDs against the prior capture and records follows, unfollows, handle renames, and star deltas."
          />
        ) : (
          <div className="surface-card overflow-hidden">
            <ul className="divide-y divide-line/60">
              {visibleEvents.map((evt) => (
                <li
                  key={evt.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface-elevated/40"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {evt.avatar_url ? (
                      <img
                        src={evt.avatar_url}
                        alt={evt.login}
                        className="h-9 w-9 rounded-full border border-line object-cover"
                      />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-warn/30 bg-warn/10 text-warn">
                        <Star className="h-4 w-4" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {evt.type === "followed" && (
                          <>
                            <Badge tone="pulse">
                              <UserPlus className="h-3 w-3" /> Followed
                            </Badge>
                            <span className="font-mono text-sm font-semibold text-ink">
                              @{evt.login}
                            </span>
                          </>
                        )}
                        {evt.type === "unfollowed" && (
                          <>
                            <Badge tone="loss">
                              <UserMinus className="h-3 w-3" /> Unfollowed
                            </Badge>
                            <span className="font-mono text-sm font-semibold text-ink">
                              @{evt.login}
                            </span>
                          </>
                        )}
                        {evt.type === "renamed" && (
                          <>
                            <Badge tone="signal">ID Renamed</Badge>
                            <span className="inline-flex items-center gap-1.5 font-mono text-sm text-ink">
                              <span className="text-ink-muted line-through">
                                @{evt.previousLogin}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-signal" />
                              <span className="font-semibold">@{evt.login}</span>
                            </span>
                          </>
                        )}
                        {evt.type === "star_delta" && (
                          <>
                            <Badge tone="warn">
                              <Star className="h-3 w-3" />
                              {evt.delta && evt.delta > 0 ? "+" : ""}
                              {evt.delta} stars
                            </Badge>
                            <span className="font-mono text-sm font-semibold text-ink">
                              {evt.repoName}
                            </span>
                          </>
                        )}
                        {evt.type === "started_following" && (
                          <>
                            <Badge tone="neutral">
                              <UserCheck className="h-3 w-3" /> You followed
                            </Badge>
                            <span className="font-mono text-sm font-semibold text-ink">
                              @{evt.login}
                            </span>
                          </>
                        )}
                        {evt.type === "stopped_following" && (
                          <>
                            <Badge tone="neutral">You unfollowed</Badge>
                            <span className="font-mono text-sm font-semibold text-ink">
                              @{evt.login}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                        {formatFullDate(evt.timestamp)} ·{" "}
                        {formatRelativeTime(evt.timestamp)}
                        {evt.userId ? ` · UID ${evt.userId}` : ""}
                      </p>
                    </div>
                  </div>
                  {evt.html_url && (
                    <a
                      href={evt.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-ink-muted hover:border-pulse/40 hover:text-ink"
                    >
                      GitHub
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )
      ) : visiblePeople.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title="No accounts match this view"
          description="Try clearing your search filter or switching to another audience segment."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePeople.map((person) => (
            <a
              key={person.id}
              href={person.html_url}
              target="_blank"
              rel="noreferrer"
              className="surface-card group flex items-center justify-between gap-3 p-4 transition-colors hover:border-pulse/40"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={person.avatar_url}
                  alt={person.login}
                  className="h-10 w-10 rounded-full border border-line object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm font-semibold text-ink group-hover:text-pulse">
                    @{person.login}
                  </p>
                  <p className="font-mono text-[11px] text-ink-muted">
                    UID #{person.id}
                  </p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-pulse" />
            </a>
          ))}
        </div>
      )}

      {/* Snapshot History Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Snapshot timeline drawer"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line bg-surface p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Snapshot Timeline
                </h2>
                <p className="text-xs text-ink-muted">
                  Stored locally for @{snapshot.profile.login}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close drawer"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-elevated hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ul className="mt-4 flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
              {[...snapshots].reverse().map((s, idx) => (
                <li
                  key={s.id}
                  className="rounded-xl border border-line bg-surface-elevated/50 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-ink">
                      {idx === 0 ? "Latest Snapshot" : `Snapshot #${snapshots.length - idx}`}
                    </span>
                    <Badge tone={s.source === "live" ? "pulse" : "signal"}>
                      {s.source}
                    </Badge>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-ink-muted">
                    {new Date(s.capturedAt).toLocaleString()}
                  </p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 text-center font-mono text-xs">
                    <div className="rounded-lg bg-canvas/70 py-1.5">
                      <div className="text-[10px] text-ink-muted">Followers</div>
                      <div className="font-semibold text-ink">{s.followers.length}</div>
                    </div>
                    <div className="rounded-lg bg-canvas/70 py-1.5">
                      <div className="text-[10px] text-ink-muted">Repos</div>
                      <div className="font-semibold text-ink">{s.repos.length}</div>
                    </div>
                    <div className="rounded-lg bg-canvas/70 py-1.5">
                      <div className="text-[10px] text-ink-muted">Diffs</div>
                      <div className="font-semibold text-pulse">{s.events.length}</div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
