import React from "react";
import { cn } from "@/lib/format";

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "pulse" | "signal" | "warn" | "loss";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tone === "neutral" && "border-line bg-surface-elevated text-ink-muted",
        tone === "pulse" && "border-pulse/30 bg-pulse/12 text-pulse",
        tone === "signal" && "border-signal/30 bg-signal/12 text-signal",
        tone === "warn" && "border-warn/30 bg-warn/12 text-warn",
        tone === "loss" && "border-loss/30 bg-loss/12 text-loss",
        className
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="surface-card flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface-elevated text-ink-muted">
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      <p className="max-w-md text-sm text-ink-muted">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
