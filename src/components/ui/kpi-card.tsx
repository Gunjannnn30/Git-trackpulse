import React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/format";

interface KpiCardProps {
  label: string;
  value: string | number;
  hint?: string;
  delta?: {
    label: string;
    direction: "up" | "down" | "flat";
  };
  icon?: React.ReactNode;
  accent?: "pulse" | "signal" | "warn" | "loss" | "default";
}

const ACCENT_RING: Record<NonNullable<KpiCardProps["accent"]>, string> = {
  pulse: "bg-pulse/12 text-pulse border-pulse/25",
  signal: "bg-signal/12 text-signal border-signal/25",
  warn: "bg-warn/12 text-warn border-warn/25",
  loss: "bg-loss/12 text-loss border-loss/25",
  default: "bg-surface-elevated text-ink-muted border-line",
};

export function KpiCard({
  label,
  value,
  hint,
  delta,
  icon,
  accent = "default",
}: KpiCardProps) {
  return (
    <div className="surface-card group relative flex flex-col justify-between gap-3 p-5 transition-colors hover:border-pulse/40">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          {label}
        </span>
        {icon && (
          <span
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg border",
              ACCENT_RING[accent]
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <div className="flex items-end justify-between gap-2">
        <span className="font-display text-3xl font-bold tracking-tight text-ink tabular-nums">
          {value}
        </span>
        {delta && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-xs font-medium tabular-nums",
              delta.direction === "up" && "bg-pulse/12 text-pulse",
              delta.direction === "down" && "bg-loss/12 text-loss",
              delta.direction === "flat" &&
                "bg-surface-elevated text-ink-muted"
            )}
          >
            {delta.direction === "up" && <ArrowUpRight className="h-3.5 w-3.5" />}
            {delta.direction === "down" && (
              <ArrowDownRight className="h-3.5 w-3.5" />
            )}
            {delta.direction === "flat" && <Minus className="h-3.5 w-3.5" />}
            {delta.label}
          </span>
        )}
      </div>
      {hint && <p className="text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}
