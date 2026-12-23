"use client";

import React, { useRef, useState } from "react";
import {
  Download,
  KeyRound,
  Lock,
  Trash2,
  Upload,
  UserCheck,
} from "lucide-react";
import { useTrackPulse } from "@/components/trackpulse-provider";
import { Badge } from "@/components/ui/badge";

export default function SettingsPage() {
  const {
    tokenValue,
    updateToken,
    hasToken,
    rateLimitRemaining,
    trackedUsers,
    snapshot,
    selectTrackedUser,
    removeTrackedUser,
    exportCurrentWorkspace,
    importWorkspaceFile,
  } = useTrackPulse();

  const [draftToken, setDraftToken] = useState(tokenValue);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSaveToken = (e: React.FormEvent) => {
    e.preventDefault();
    updateToken(draftToken);
    setStatusMsg(
      draftToken.trim()
        ? "GitHub token saved locally in this browser."
        : "GitHub token removed."
    );
    setErrorMsg(null);
  };

  const handleExport = () => {
    const json = exportCurrentWorkspace();
    if (!json) return;
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trackpulse-backup-${snapshot.profile.login}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg("Workspace JSON backup downloaded.");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importWorkspaceFile(text);
      setStatusMsg(`Imported backup from ${file.name}.`);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to import JSON backup."
      );
      setStatusMsg(null);
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Settings &amp; Snapshot Storage
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Manage your optional GitHub Personal Access Token, tracked accounts,
          and local JSON archive backups.
        </p>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-pulse/30 bg-pulse/10 px-4 py-2.5 text-xs font-medium text-pulse">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-loss/30 bg-loss/10 px-4 py-2.5 text-xs font-medium text-loss">
          {errorMsg}
        </div>
      )}

      {/* Token form */}
      <section className="surface-card flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
              <KeyRound className="h-4 w-4 text-pulse" />
              GitHub Personal Access Token (Optional)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Raises the API rate limit from 60 to 5,000 req/hr and unlocks real
              14-day repository traffic views, clones, referrers, and popular
              pages that TrackPulse archives permanently on every sync.
            </p>
          </div>
          <Badge tone={hasToken ? "pulse" : "neutral"}>
            {hasToken ? "Active" : "Not set"}
          </Badge>
        </div>

        <form onSubmit={handleSaveToken} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="password"
            value={draftToken}
            onChange={(e) => setDraftToken(e.target.value)}
            placeholder="ghp_... or github_pat_..."
            aria-label="GitHub Personal Access Token"
            className="flex-1 rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted focus:border-pulse focus:outline-none focus:ring-2 focus:ring-pulse/20"
          />
          <button
            type="submit"
            className="rounded-xl bg-pulse px-4 py-2.5 text-xs font-semibold text-canvas hover:opacity-90"
          >
            Save Token
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-pulse" />
            Stored strictly in your browser&apos;s localStorage — never persisted on any server.
          </span>
          {rateLimitRemaining && (
            <span className="font-mono">Rate limit left: {rateLimitRemaining}</span>
          )}
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="surface-card flex flex-col gap-4 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Backup &amp; Restore History
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Export your entire snapshot archive (including merged traffic points
            and audience diff events) as portable JSON, or restore on another
            device.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface-elevated px-4 py-2 text-xs font-semibold text-ink hover:border-pulse/40"
          >
            <Download className="h-4 w-4 text-pulse" />
            Export JSON Backup
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface-elevated px-4 py-2 text-xs font-semibold text-ink hover:border-signal/40"
          >
            <Upload className="h-4 w-4 text-signal" />
            Import JSON Backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImport}
          />
        </div>
      </section>

      {/* Tracked Accounts */}
      <section className="surface-card flex flex-col gap-4 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Tracked GitHub Accounts
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Quickly switch between synced profiles stored in this browser.
          </p>
        </div>

        {trackedUsers.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-xs text-ink-muted">
            No live profiles synced yet. Use the search bar at the top to sync a
            GitHub username.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {trackedUsers.map((u) => {
              const active = snapshot.profile.login.toLowerCase() === u;
              return (
                <li
                  key={u}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-elevated/40 px-4 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => selectTrackedUser(u)}
                    className="inline-flex items-center gap-2 font-mono text-sm font-medium text-ink hover:text-pulse"
                  >
                    <UserCheck
                      className={`h-4 w-4 ${active ? "text-pulse" : "text-ink-muted"}`}
                    />
                    @{u}
                    {active && <Badge tone="pulse">Active</Badge>}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTrackedUser(u)}
                    aria-label={`Remove @${u}`}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-loss/15 hover:text-loss"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
