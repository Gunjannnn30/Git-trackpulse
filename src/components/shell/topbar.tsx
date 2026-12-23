"use client";

import React, { useState } from "react";
import {
  Menu,
  Moon,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { useTrackPulse } from "@/components/trackpulse-provider";
import { useTheme } from "@/components/theme-provider";
import { cn, formatRelativeTime } from "@/lib/format";
import type { TimeRange } from "@/lib/types";

const RANGES: { value: TimeRange; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "all", label: "ALL" },
];

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const {
    snapshot,
    timeRange,
    setTimeRange,
    isSyncing,
    isDemo,
    syncUsername,
    syncError,
    clearSyncError,
    loadDemo,
  } = useTrackPulse();
  const { theme, toggleTheme } = useTheme();
  const [handle, setHandle] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = handle.trim() || (!isDemo ? snapshot.profile.login : "");
    if (!target) return;
    const ok = await syncUsername(target);
    if (ok) setHandle("");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-md">
      {isDemo && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-signal/25 bg-signal/10 px-4 py-1.5 text-xs text-signal sm:px-6">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="h-3.5 w-3.5" />
            Viewing sample 120-day workspace — enter any GitHub username to snapshot live data.
          </span>
          <button
            type="button"
            onClick={() => syncUsername("Gunjannnn30")}
            disabled={isSyncing}
            className="font-mono font-semibold underline decoration-signal/60 underline-offset-2 hover:text-ink"
          >
            Quick load @Gunjannnn30 →
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="rounded-lg border border-line bg-surface p-2 text-ink-muted hover:text-ink lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <form
            onSubmit={handleSubmit}
            className="relative flex w-full max-w-sm items-center"
          >
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder={`Sync GitHub user (current: @${snapshot.profile.login})`}
              aria-label="GitHub username to sync"
              className="w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-20 font-mono text-xs text-ink placeholder:text-ink-muted focus:border-pulse focus:outline-none focus:ring-2 focus:ring-pulse/20"
            />
            <button
              type="submit"
              disabled={isSyncing}
              className="absolute right-1.5 inline-flex items-center gap-1 rounded-lg bg-pulse px-2.5 py-1 text-xs font-semibold text-canvas transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <RefreshCw
                className={cn("h-3 w-3", isSyncing && "animate-spin")}
              />
              {isSyncing ? "Sync…" : "Sync"}
            </button>
          </form>

          {!isDemo && (
            <button
              type="button"
              onClick={() => syncUsername(snapshot.profile.login)}
              disabled={isSyncing}
              title={`Last synced ${formatRelativeTime(snapshot.capturedAt)}`}
              className="hidden items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-ink-muted transition-colors hover:border-pulse/40 hover:text-ink xl:inline-flex"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5 text-pulse", isSyncing && "animate-spin")}
              />
              <span>Synced {formatRelativeTime(snapshot.capturedAt)}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Global range selector */}
          <div
            role="group"
            aria-label="Time range"
            className="inline-flex rounded-xl border border-line bg-surface p-0.5"
          >
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setTimeRange(r.value)}
                className={cn(
                  "rounded-lg px-2.5 py-1 font-mono text-xs font-medium transition-colors",
                  timeRange === r.value
                    ? "bg-surface-elevated text-pulse"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          {!isDemo && (
            <button
              type="button"
              onClick={loadDemo}
              className="hidden rounded-xl border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink sm:inline-flex"
            >
              Demo
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="rounded-xl border border-line bg-surface p-2 text-ink-muted transition-colors hover:border-pulse/40 hover:text-ink"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {syncError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 border-t border-loss/30 bg-loss/10 px-4 py-2 text-xs text-loss sm:px-6"
        >
          <span>{syncError}</span>
          <button
            type="button"
            onClick={clearSyncError}
            aria-label="Dismiss error"
            className="rounded p-0.5 hover:bg-loss/15"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </header>
  );
}
