"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createDemoSnapshot } from "@/lib/demo-data";
import {
  diffSnapshots,
  mergeTrafficHistory,
} from "@/lib/snapshot-engine";
import {
  deleteWorkspace,
  exportWorkspaceJson,
  getActiveUsername,
  getSavedToken,
  importWorkspaceJson,
  listTrackedUsernames,
  loadWorkspace,
  saveSnapshot,
  setSavedToken,
} from "@/lib/storage";
import type {
  AudienceEvent,
  ProfileSnapshot,
  StoredWorkspace,
  TimeRange,
} from "@/lib/types";

interface TrackPulseContextValue {
  snapshot: ProfileSnapshot;
  snapshots: ProfileSnapshot[];
  allEvents: AudienceEvent[];
  trackedUsers: string[];
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  isDemo: boolean;
  isSyncing: boolean;
  syncError: string | null;
  clearSyncError: () => void;
  hasToken: boolean;
  tokenValue: string;
  updateToken: (token: string) => void;
  rateLimitRemaining: string | null;
  syncUsername: (username: string) => Promise<boolean>;
  loadDemo: () => void;
  selectTrackedUser: (username: string) => void;
  removeTrackedUser: (username: string) => void;
  exportCurrentWorkspace: () => string | null;
  importWorkspaceFile: (jsonText: string) => void;
  hydrated: boolean;
}

const TrackPulseContext = createContext<TrackPulseContextValue | null>(null);

export function TrackPulseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const demoSnap = useMemo(() => createDemoSnapshot(), []);
  const [hydrated, setHydrated] = useState(false);
  const [workspace, setWorkspace] = useState<StoredWorkspace | null>(null);
  const [trackedUsers, setTrackedUsers] = useState<string[]>([]);
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [tokenValue, setTokenValue] = useState("");
  const [rateLimitRemaining, setRateLimitRemaining] = useState<string | null>(
    null
  );

  useEffect(() => {
    setTokenValue(getSavedToken());
    const users = listTrackedUsernames();
    setTrackedUsers(users);
    const active = getActiveUsername();
    if (active) {
      const ws = loadWorkspace(active);
      if (ws) setWorkspace(ws);
    }
    setHydrated(true);
  }, []);

  const snapshot = useMemo(() => {
    if (workspace && workspace.snapshots.length > 0) {
      return workspace.snapshots[workspace.snapshots.length - 1];
    }
    return demoSnap;
  }, [workspace, demoSnap]);

  const snapshots = useMemo(() => {
    if (workspace && workspace.snapshots.length > 0) {
      return workspace.snapshots;
    }
    return [demoSnap];
  }, [workspace, demoSnap]);

  const allEvents = useMemo(() => {
    const merged: AudienceEvent[] = [];
    for (const s of snapshots) {
      if (Array.isArray(s.events)) merged.push(...s.events);
    }
    return merged.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [snapshots]);

  const isDemo = !workspace || snapshot.source === "demo";

  const updateToken = useCallback((token: string) => {
    const trimmed = token.trim();
    setTokenValue(trimmed);
    setSavedToken(trimmed);
  }, []);

  const syncUsername = useCallback(
    async (rawUsername: string): Promise<boolean> => {
      const username = rawUsername.trim().replace(/^@/, "");
      if (!username) {
        setSyncError("Enter a valid GitHub username.");
        return false;
      }

      setIsSyncing(true);
      setSyncError(null);

      try {
        const headers: HeadersInit = {};
        const activeToken = getSavedToken();
        if (activeToken) {
          headers["x-github-token"] = activeToken;
        }

        const res = await fetch(
          `/api/github/sync?username=${encodeURIComponent(username)}`,
          { headers, cache: "no-store" }
        );
        const payload = (await res.json()) as {
          snapshot?: ProfileSnapshot;
          error?: string;
          rateLimitRemaining?: string | null;
        };

        if (!res.ok || !payload.snapshot) {
          setSyncError(payload.error ?? "Failed to sync GitHub profile.");
          return false;
        }

        if (payload.rateLimitRemaining) {
          setRateLimitRemaining(payload.rateLimitRemaining);
        }

        const incoming = payload.snapshot;
        const existingWs = loadWorkspace(incoming.profile.login);
        const previous =
          existingWs && existingWs.snapshots.length > 0
            ? existingWs.snapshots[existingWs.snapshots.length - 1]
            : null;

        // Compute rename-safe audience & star diffs against last snapshot
        const computedEvents = diffSnapshots(previous, incoming);
        incoming.events = computedEvents;

        // Merge long-term traffic history beyond GitHub's 14-day window
        if (previous) {
          incoming.trafficByRepo = mergeTrafficHistory(
            previous.trafficByRepo,
            incoming.trafficByRepo
          );
          const starMap = new Map<string, number>();
          for (const pt of previous.starHistory) {
            starMap.set(pt.date, pt.totalStars);
          }
          for (const pt of incoming.starHistory) {
            starMap.set(pt.date, pt.totalStars);
          }
          incoming.starHistory = Array.from(starMap.entries())
            .map(([date, totalStars]) => ({ date, totalStars }))
            .sort((a, b) => a.date.localeCompare(b.date));
        }

        const updatedWs = saveSnapshot(incoming);
        setWorkspace(updatedWs);
        setTrackedUsers(listTrackedUsernames());
        return true;
      } catch {
        setSyncError("Network error while reaching GitHub API.");
        return false;
      } finally {
        setIsSyncing(false);
      }
    },
    []
  );

  const loadDemo = useCallback(() => {
    setWorkspace(null);
    setSyncError(null);
  }, []);

  const selectTrackedUser = useCallback((username: string) => {
    const ws = loadWorkspace(username);
    if (ws) {
      setWorkspace(ws);
      setSyncError(null);
    }
  }, []);

  const removeTrackedUser = useCallback(
    (username: string) => {
      deleteWorkspace(username);
      const users = listTrackedUsernames();
      setTrackedUsers(users);
      if (workspace?.username.toLowerCase() === username.toLowerCase()) {
        setWorkspace(null);
      }
    },
    [workspace]
  );

  const exportCurrentWorkspace = useCallback(() => {
    const target: StoredWorkspace = workspace ?? {
      username: demoSnap.profile.login,
      snapshots: [demoSnap],
      lastSyncedAt: demoSnap.capturedAt,
    };
    return exportWorkspaceJson(target);
  }, [workspace, demoSnap]);

  const importWorkspaceFile = useCallback((jsonText: string) => {
    const imported = importWorkspaceJson(jsonText);
    setWorkspace(imported);
    setTrackedUsers(listTrackedUsernames());
    setSyncError(null);
  }, []);

  const clearSyncError = useCallback(() => setSyncError(null), []);

  const value: TrackPulseContextValue = {
    snapshot,
    snapshots,
    allEvents,
    trackedUsers,
    timeRange,
    setTimeRange,
    isDemo,
    isSyncing,
    syncError,
    clearSyncError,
    hasToken: tokenValue.length > 0,
    tokenValue,
    updateToken,
    rateLimitRemaining,
    syncUsername,
    loadDemo,
    selectTrackedUser,
    removeTrackedUser,
    exportCurrentWorkspace,
    importWorkspaceFile,
    hydrated,
  };

  return (
    <TrackPulseContext.Provider value={value}>
      {children}
    </TrackPulseContext.Provider>
  );
}

export function useTrackPulse() {
  const ctx = useContext(TrackPulseContext);
  if (!ctx) {
    throw new Error("useTrackPulse must be used within TrackPulseProvider");
  }
  return ctx;
}
