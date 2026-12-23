import type {
  AudienceEvent,
  AudienceSegments,
  GitHubIdentity,
  ProfileSnapshot,
  RepoTraffic,
  TrafficPoint,
} from "./types";

/**
 * Computes timestamped audience and star diff events between two snapshots.
 * Matching is performed by numeric GitHub user ID so renamed accounts are
 * preserved as rename events instead of false unfollow + follow pairs.
 */
export function diffSnapshots(
  previous: ProfileSnapshot | null,
  current: ProfileSnapshot
): AudienceEvent[] {
  if (!previous) return [];
  const events: AudienceEvent[] = [];
  const ts = current.capturedAt;

  // --- Followers diff (keyed by numeric ID) ---
  const prevFollowers = new Map<number, GitHubIdentity>(
    previous.followers.map((u) => [u.id, u])
  );
  const currFollowers = new Map<number, GitHubIdentity>(
    current.followers.map((u) => [u.id, u])
  );

  for (const [id, user] of currFollowers) {
    const old = prevFollowers.get(id);
    if (!old) {
      events.push({
        id: `follow-${id}-${ts}`,
        timestamp: ts,
        type: "followed",
        userId: id,
        login: user.login,
        avatar_url: user.avatar_url,
        html_url: user.html_url,
      });
    } else if (old.login !== user.login) {
      events.push({
        id: `rename-${id}-${ts}`,
        timestamp: ts,
        type: "renamed",
        userId: id,
        login: user.login,
        previousLogin: old.login,
        avatar_url: user.avatar_url,
        html_url: user.html_url,
      });
    }
  }

  for (const [id, user] of prevFollowers) {
    if (!currFollowers.has(id)) {
      events.push({
        id: `unfollow-${id}-${ts}`,
        timestamp: ts,
        type: "unfollowed",
        userId: id,
        login: user.login,
        avatar_url: user.avatar_url,
        html_url: user.html_url,
      });
    }
  }

  // --- Following diff ---
  const prevFollowing = new Map<number, GitHubIdentity>(
    previous.following.map((u) => [u.id, u])
  );
  const currFollowing = new Map<number, GitHubIdentity>(
    current.following.map((u) => [u.id, u])
  );

  for (const [id, user] of currFollowing) {
    if (!prevFollowing.has(id)) {
      events.push({
        id: `started-${id}-${ts}`,
        timestamp: ts,
        type: "started_following",
        userId: id,
        login: user.login,
        avatar_url: user.avatar_url,
        html_url: user.html_url,
      });
    }
  }

  for (const [id, user] of prevFollowing) {
    if (!currFollowing.has(id)) {
      events.push({
        id: `stopped-${id}-${ts}`,
        timestamp: ts,
        type: "stopped_following",
        userId: id,
        login: user.login,
        avatar_url: user.avatar_url,
        html_url: user.html_url,
      });
    }
  }

  // --- Repository star delta diff ---
  const prevStars = new Map<number, number>(
    previous.repos.map((r) => [r.id, r.stargazers_count])
  );
  for (const repo of current.repos) {
    const oldStars = prevStars.get(repo.id);
    if (oldStars !== undefined && repo.stargazers_count !== oldStars) {
      const delta = repo.stargazers_count - oldStars;
      events.push({
        id: `star-${repo.id}-${ts}`,
        timestamp: ts,
        type: "star_delta",
        login: current.profile.login,
        repoName: repo.name,
        delta,
        html_url: repo.html_url,
      });
    }
  }

  return events;
}

/**
 * Merges newly fetched 14-day GitHub traffic points with previously stored
 * historical traffic so data is preserved indefinitely.
 */
export function mergeTrafficHistory(
  existing: Record<string, RepoTraffic>,
  incoming: Record<string, RepoTraffic>
): Record<string, RepoTraffic> {
  const merged: Record<string, RepoTraffic> = { ...existing };

  for (const [repoName, nextTraffic] of Object.entries(incoming)) {
    const prev = merged[repoName];
    if (!prev) {
      merged[repoName] = nextTraffic;
      continue;
    }

    const dailyMap = new Map<string, TrafficPoint>();
    for (const pt of prev.daily) dailyMap.set(pt.date, pt);
    for (const pt of nextTraffic.daily) {
      const old = dailyMap.get(pt.date);
      if (!old) {
        dailyMap.set(pt.date, pt);
      } else {
        dailyMap.set(pt.date, {
          date: pt.date,
          views: Math.max(old.views, pt.views),
          uniqueViews: Math.max(old.uniqueViews, pt.uniqueViews),
          clones: Math.max(old.clones, pt.clones),
          uniqueClones: Math.max(old.uniqueClones, pt.uniqueClones),
        });
      }
    }

    const daily = Array.from(dailyMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    merged[repoName] = {
      repoName,
      daily,
      referrers: nextTraffic.referrers.length
        ? nextTraffic.referrers
        : prev.referrers,
      popularPaths: nextTraffic.popularPaths.length
        ? nextTraffic.popularPaths
        : prev.popularPaths,
    };
  }

  return merged;
}

export function computeAudienceSegments(
  snapshot: ProfileSnapshot,
  allEvents: AudienceEvent[]
): AudienceSegments {
  const followerIds = new Set(snapshot.followers.map((u) => u.id));
  const followingIds = new Set(snapshot.following.map((u) => u.id));

  const mutuals = snapshot.followers.filter((u) => followingIds.has(u.id));
  const fans = snapshot.followers.filter((u) => !followingIds.has(u.id));
  const notFollowingBack = snapshot.following.filter(
    (u) => !followerIds.has(u.id)
  );
  const renamedEvents = allEvents.filter((e) => e.type === "renamed");

  return {
    followers: snapshot.followers,
    following: snapshot.following,
    mutuals,
    fans,
    notFollowingBack,
    events: [...allEvents].sort((a, b) =>
      b.timestamp.localeCompare(a.timestamp)
    ),
    renamedEvents,
  };
}

export function aggregateDailyTraffic(
  trafficByRepo: Record<string, RepoTraffic>
): TrafficPoint[] {
  const byDate = new Map<string, TrafficPoint>();
  for (const traffic of Object.values(trafficByRepo)) {
    for (const point of traffic.daily) {
      const existing = byDate.get(point.date);
      if (!existing) {
        byDate.set(point.date, { ...point });
      } else {
        existing.views += point.views;
        existing.uniqueViews += point.uniqueViews;
        existing.clones += point.clones;
        existing.uniqueClones += point.uniqueClones;
      }
    }
  }
  return Array.from(byDate.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

export function calculateStreaks(days: { date: string; count: number }[]): {
  current: number;
  longest: number;
  total: number;
  activeDays: number;
} {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let running = 0;
  let total = 0;
  let activeDays = 0;

  for (const day of sorted) {
    total += day.count;
    if (day.count > 0) {
      activeDays += 1;
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  let current = 0;
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    if (sorted[i].count > 0) {
      current += 1;
    } else if (i === sorted.length - 1) {
      // Allow today to still be 0 without breaking yesterday's active streak
      continue;
    } else {
      break;
    }
  }

  return { current, longest, total, activeDays };
}
