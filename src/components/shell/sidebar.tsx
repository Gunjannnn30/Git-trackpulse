"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  AlertCircle,
  Award,
  Flame,
  FolderGit2,
  LayoutDashboard,
  Settings,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/format";
import { useTrackPulse } from "@/components/trackpulse-provider";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/audience", label: "Audience", icon: Users },
  { href: "/dashboard/repositories", label: "Repositories", icon: FolderGit2 },
  { href: "/dashboard/contributions", label: "Contributions", icon: Flame },
  { href: "/dashboard/attention", label: "Needs Attention", icon: AlertCircle },
  { href: "/dashboard/pulse", label: "Pulse Card", icon: Award },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { snapshot, snapshots, isDemo, allEvents } = useTrackPulse();

  const attentionCount = snapshot.attention.length;

  const content = (
    <div className="flex h-full flex-col justify-between gap-6 p-4">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/" onClick={onClose} className="focus:outline-none">
            <Logo />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-elevated hover:text-ink lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Dashboard navigation" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-pulse/12 text-pulse ring-1 ring-pulse/25"
                    : "text-ink-muted hover:bg-surface-elevated hover:text-ink"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.href === "/dashboard/attention" && attentionCount > 0 && (
                  <span className="rounded-full bg-warn/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-warn tabular-nums">
                    {attentionCount}
                  </span>
                )}
                {item.href === "/dashboard/audience" && allEvents.length > 0 && (
                  <span className="rounded-full bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-ink-muted tabular-nums">
                    {allEvents.length}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Snapshot status footer */}
      <div className="rounded-xl border border-line bg-surface-elevated/60 p-3.5">
        <div className="flex items-center gap-2.5">
          <img
            src={snapshot.profile.avatar_url}
            alt={snapshot.profile.login}
            className="h-9 w-9 rounded-full border border-line object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">
              {snapshot.profile.name ?? snapshot.profile.login}
            </p>
            <p className="truncate font-mono text-xs text-ink-muted">
              @{snapshot.profile.login}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-pulse" />
            {isDemo ? "Demo history" : `${snapshots.length} snapshot${snapshots.length === 1 ? "" : "s"}`}
          </span>
          <span className="font-mono text-[11px]">
            {snapshot.tokenAuthenticated ? "PAT active" : "Public API"}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:block">
        <div className="sticky top-0 h-dvh overflow-y-auto">{content}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[82vw] border-r border-line bg-surface shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
