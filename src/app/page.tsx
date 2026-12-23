"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Award,
  Clock,
  Flame,
  FolderGit2,
  Github,
  History,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { useTrackPulse } from "@/components/trackpulse-provider";

const FEATURES = [
  {
    icon: Clock,
    title: "Traffic Beyond 14 Days",
    description:
      "GitHub discards repository views and clones after two weeks. TrackPulse merges every sync into an indefinite local time-series archive.",
    accent: "text-pulse bg-pulse/12 border-pulse/25",
  },
  {
    icon: Users,
    title: "Rename-Safe Audience Diffing",
    description:
      "Followers and following are matched by numeric GitHub user ID, so handle changes are logged as renames instead of phantom unfollows.",
    accent: "text-signal bg-signal/12 border-signal/25",
  },
  {
    icon: FolderGit2,
    title: "Repository Health Scoring",
    description:
      "Grade every repository on description, license, topics, live links, push freshness, and issue hygiene with clear action hints.",
    accent: "text-warn bg-warn/12 border-warn/25",
  },
  {
    icon: Flame,
    title: "Contribution Rhythm",
    description:
      "Explore a 52-week heatmap, current and longest streaks, and weekday shipping cadence with zero backend setup required.",
    accent: "text-pulse bg-pulse/12 border-pulse/25",
  },
  {
    icon: ShieldCheck,
    title: "Needs Attention Queue",
    description:
      "Triage open issues and pull requests waiting across your active repositories with staleness indicators and direct GitHub jumps.",
    accent: "text-loss bg-loss/12 border-loss/25",
  },
  {
    icon: Award,
    title: "Shareable Pulse Card",
    description:
      "Synthesize stars, streaks, hygiene, and stack breadth into a developer archetype and export a crisp 1200×630 PNG card.",
    accent: "text-signal bg-signal/12 border-signal/25",
  },
];

const MOCK_BARS = [28, 42, 36, 58, 52, 74, 65, 88, 79, 96, 84, 100, 92, 110];

export default function LandingPage() {
  const router = useRouter();
  const { syncUsername, loadDemo, isSyncing } = useTrackPulse();
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = username.trim().replace(/^@/, "");
    if (!cleaned) {
      setError("Enter a GitHub username to analyze.");
      return;
    }
    setError(null);
    const ok = await syncUsername(cleaned);
    if (ok) {
      router.push("/dashboard");
    } else {
      setError("Could not load that profile. Try another username or explore the demo.");
    }
  };

  const handleDemo = () => {
    loadDemo();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-line/80 bg-canvas/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="focus:outline-none">
            <Logo />
          </Link>
          <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-4">
            <a
              href="#features"
              className="hidden text-sm font-medium text-ink-muted transition-colors hover:text-ink sm:inline-block"
            >
              Features
            </a>
            <a
              href="#architecture"
              className="hidden text-sm font-medium text-ink-muted transition-colors hover:text-ink sm:inline-block"
            >
              How it works
            </a>
            <button
              type="button"
              onClick={handleDemo}
              className="rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-pulse/40 sm:text-sm"
            >
              Live Demo
            </button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line telemetry-grid">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[720px] -translate-x-1/2 rounded-full bg-pulse/12 blur-[110px]"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-pulse/30 bg-pulse/10 px-3 py-1 font-mono text-xs font-medium text-pulse">
              <Sparkles className="h-3.5 w-3.5" />
              No signup required · Local-first snapshot storage
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              GitHub forgets after 14 days.{" "}
              <span className="bg-gradient-to-r from-pulse via-signal to-pulse bg-clip-text text-transparent">
                TrackPulse keeps every signal.
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Capture long-term repository traffic, run numeric-ID follower and
              unfollower diffs that survive handle renames, grade repository
              health, and export your developer Pulse card — straight from your
              browser.
            </p>

            <form
              onSubmit={handleAnalyze}
              className="flex w-full max-w-xl flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Github className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter any GitHub username (e.g. Gunjannnn30)"
                  aria-label="GitHub username"
                  className="w-full rounded-xl border border-line bg-surface py-3 pl-10 pr-4 font-mono text-sm text-ink placeholder:text-ink-muted focus:border-pulse focus:outline-none focus:ring-2 focus:ring-pulse/25"
                />
              </div>
              <button
                type="submit"
                disabled={isSyncing}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-pulse px-5 py-3 text-sm font-semibold text-canvas transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {isSyncing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Syncing…
                  </>
                ) : (
                  <>
                    Analyze Profile
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {error && <p className="text-xs font-medium text-loss">{error}</p>}

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-ink-muted">
              <button
                type="button"
                onClick={handleDemo}
                className="font-mono font-medium text-signal underline decoration-signal/40 underline-offset-4 hover:text-ink"
              >
                Explore 120-day live demo →
              </button>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-pulse" />
                Optional PAT stays strictly in your browser
              </span>
              <span className="inline-flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-pulse" />
                JSON backup &amp; restore included
              </span>
            </div>
          </div>

          {/* Interactive preview card */}
          <div className="lg:col-span-5">
            <div className="surface-card relative overflow-hidden p-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-line pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-loss/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-warn/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-pulse/80" />
                </div>
                <span className="font-mono text-[11px] text-ink-muted">
                  snapshot_diff · live telemetry
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-line bg-surface-elevated/60 p-3.5">
                  <span className="text-[11px] uppercase tracking-wider text-ink-muted">
                    Views (90D)
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-display text-2xl font-bold tabular-nums">
                      18.4k
                    </span>
                    <span className="font-mono text-xs text-pulse">+24.6%</span>
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-surface-elevated/60 p-3.5">
                  <span className="text-[11px] uppercase tracking-wider text-ink-muted">
                    Net Audience
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-display text-2xl font-bold tabular-nums">
                      +14
                    </span>
                    <span className="font-mono text-xs text-signal">1 rename</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-line bg-surface-elevated/40 p-4">
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">Traffic retention</span>
                  <span className="inline-flex items-center gap-1 font-mono text-pulse">
                    <TrendingUp className="h-3.5 w-3.5" />
                    120 days kept
                  </span>
                </div>
                <div className="flex h-28 items-end gap-1.5">
                  {MOCK_BARS.map((val, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-sm transition-all"
                      style={{
                        height: `${Math.round((val / 110) * 100)}%`,
                        background:
                          i >= 10
                            ? "linear-gradient(180deg, #10b981 0%, #059669 100%)"
                            : "linear-gradient(180deg, rgba(6,182,212,0.8) 0%, rgba(16,185,129,0.25) 100%)",
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2 text-xs">
                <div className="flex items-center justify-between rounded-lg border border-pulse/25 bg-pulse/10 px-3 py-2">
                  <span className="font-mono text-ink">@zoe-novak followed you</span>
                  <span className="font-mono text-pulse">new</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-signal/25 bg-signal/10 px-3 py-2">
                  <span className="font-mono text-ink">
                    @kieran_codes → @dev-kieran
                  </span>
                  <span className="font-mono text-signal">ID matched</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Matrix */}
      <section
        id="features"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mb-12 max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-pulse">
            Capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Everything you need to understand your GitHub presence
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <article
                key={feat.title}
                className="surface-card flex flex-col gap-3 p-6 transition-colors hover:border-pulse/40"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${feat.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-ink">
                  {feat.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {feat.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section
        id="architecture"
        className="border-t border-line bg-surface/40"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-10 max-w-xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal">
              Zero-friction Architecture
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
              From cold open to full history in seconds
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Sync via Server Proxy",
                desc: "Next.js API routes pull public GitHub profiles, repositories, followers, following, issues, and contribution calendars safely.",
              },
              {
                step: "02",
                title: "Diff by Numeric ID",
                desc: "Each snapshot compares against the prior capture using immutable GitHub user IDs so account renames are never misclassified as unfollows.",
              },
              {
                step: "03",
                title: "Own Your Archive",
                desc: "Snapshots, traffic curves, and star timelines persist locally in your browser with one-click JSON export and restore.",
              },
            ].map((item) => (
              <div key={item.step} className="surface-card flex flex-col gap-2.5 p-6">
                <span className="font-mono text-sm font-bold text-pulse">
                  {item.step}
                </span>
                <h3 className="font-display text-lg font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-canvas">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-ink-muted sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Logo showText={false} />
            <span>
              <strong className="font-semibold text-ink">TrackPulse</strong> —
              Built by Gunjan Jain · MIT License
            </span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleDemo}
              className="hover:text-ink"
            >
              Demo Dashboard
            </button>
            <Link
              href="/dashboard/settings"
              className="hover:text-ink"
            >
              Settings
            </Link>
            <span className="inline-flex items-center gap-1 font-mono text-pulse">
              <Activity className="h-3.5 w-3.5" />
              Ready
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
