import type { ProfileSnapshot, StoredWorkspace } from "./types";

const WORKSPACE_PREFIX = "trackpulse:ws:";
const ACTIVE_USER_KEY = "trackpulse:active-user";
const TOKEN_KEY = "trackpulse:gh-token";
const MAX_SNAPSHOTS_PER_USER = 60;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function getSavedToken(): string {
  if (!isBrowser()) return "";
  try {
    return window.localStorage.getItem(TOKEN_KEY) ?? "";
  } catch {
    return "";
  }
}

export function setSavedToken(token: string): void {
  if (!isBrowser()) return;
  try {
    if (!token.trim()) {
      window.localStorage.removeItem(TOKEN_KEY);
    } else {
      window.localStorage.setItem(TOKEN_KEY, token.trim());
    }
  } catch {
    // ignore storage quota errors
  }
}

export function getActiveUsername(): string | null {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(ACTIVE_USER_KEY);
  } catch {
    return null;
  }
}

export function setActiveUsername(username: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(ACTIVE_USER_KEY, username.toLowerCase());
  } catch {
    // ignore
  }
}

export function listTrackedUsernames(): string[] {
  if (!isBrowser()) return [];
  const names: string[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(WORKSPACE_PREFIX)) {
        names.push(key.slice(WORKSPACE_PREFIX.length));
      }
    }
  } catch {
    return [];
  }
  return names.sort();
}

export function loadWorkspace(username: string): StoredWorkspace | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(
      `${WORKSPACE_PREFIX}${username.toLowerCase()}`
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredWorkspace;
    if (!Array.isArray(parsed.snapshots) || parsed.snapshots.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveSnapshot(snapshot: ProfileSnapshot): StoredWorkspace {
  const key = snapshot.profile.login.toLowerCase();
  const existing = loadWorkspace(key);
  const snapshots = existing ? [...existing.snapshots, snapshot] : [snapshot];
  const trimmed =
    snapshots.length > MAX_SNAPSHOTS_PER_USER
      ? snapshots.slice(snapshots.length - MAX_SNAPSHOTS_PER_USER)
      : snapshots;

  const workspace: StoredWorkspace = {
    username: snapshot.profile.login,
    snapshots: trimmed,
    lastSyncedAt: snapshot.capturedAt,
  };

  if (isBrowser()) {
    try {
      window.localStorage.setItem(
        `${WORKSPACE_PREFIX}${key}`,
        JSON.stringify(workspace)
      );
      setActiveUsername(key);
    } catch {
      // Compact older snapshots if localStorage quota is tight
      const compact: StoredWorkspace = {
        ...workspace,
        snapshots: trimmed.slice(-10),
      };
      try {
        window.localStorage.setItem(
          `${WORKSPACE_PREFIX}${key}`,
          JSON.stringify(compact)
        );
      } catch {
        // ignore if still full
      }
    }
  }

  return workspace;
}

export function deleteWorkspace(username: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(
      `${WORKSPACE_PREFIX}${username.toLowerCase()}`
    );
    if (getActiveUsername() === username.toLowerCase()) {
      window.localStorage.removeItem(ACTIVE_USER_KEY);
    }
  } catch {
    // ignore
  }
}

export function exportWorkspaceJson(workspace: StoredWorkspace): string {
  return JSON.stringify(workspace, null, 2);
}

export function importWorkspaceJson(raw: string): StoredWorkspace {
  const parsed = JSON.parse(raw) as StoredWorkspace;
  if (
    !parsed ||
    typeof parsed.username !== "string" ||
    !Array.isArray(parsed.snapshots) ||
    parsed.snapshots.length === 0
  ) {
    throw new Error("Invalid TrackPulse workspace backup file.");
  }
  const latest = parsed.snapshots[parsed.snapshots.length - 1];
  if (!latest?.profile?.login || !Array.isArray(latest?.repos)) {
    throw new Error("Snapshot payload is missing required profile or repo fields.");
  }
  if (isBrowser()) {
    window.localStorage.setItem(
      `${WORKSPACE_PREFIX}${parsed.username.toLowerCase()}`,
      JSON.stringify(parsed)
    );
    setActiveUsername(parsed.username.toLowerCase());
  }
  return parsed;
}
