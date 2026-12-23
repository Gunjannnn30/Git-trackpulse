"use client";

import React, { useMemo, useState } from "react";
import type { ContributionDay } from "@/lib/types";
import { formatFullDate } from "@/lib/format";

const LEVEL_COLORS: Record<number, string> = {
  0: "bg-surface-elevated border-line/50",
  1: "bg-emerald-500/25 border-emerald-500/30",
  2: "bg-emerald-500/50 border-emerald-500/55",
  3: "bg-emerald-500/75 border-emerald-400/70",
  4: "bg-emerald-400 border-emerald-300",
};

export function ContributionHeatmap({ days }: { days: ContributionDay[] }) {
  const [hovered, setHovered] = useState<ContributionDay | null>(null);

  const weeks = useMemo(() => {
    if (!days || days.length === 0) return [];
    const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
    const padded: (ContributionDay | null)[] = [];
    const firstDay = new Date(`${sorted[0].date}T12:00:00Z`).getUTCDay();
    for (let i = 0; i < firstDay; i += 1) padded.push(null);
    for (const d of sorted) padded.push(d);

    const cols: (ContributionDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }
    return cols;
  }, [days]);

  return (
    <div className="flex flex-col gap-3">
      <div className="table-scroll pb-2" tabIndex={0} role="region" aria-label="Annual contribution heatmap">
        <div className="inline-flex gap-1">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {week.map((day, dIdx) =>
                day ? (
                  <button
                    key={day.date}
                    type="button"
                    aria-label={`${day.count} contributions on ${formatFullDate(day.date)}`}
                    onMouseEnter={() => setHovered(day)}
                    onFocus={() => setHovered(day)}
                    className={`h-3 w-3 rounded-[3px] border transition-transform hover:scale-125 focus:scale-125 focus:outline-none focus:ring-1 focus:ring-signal ${LEVEL_COLORS[day.level] ?? LEVEL_COLORS[0]}`}
                  />
                ) : (
                  <span key={`pad-${wIdx}-${dIdx}`} className="h-3 w-3" />
                )
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <span className="font-mono">
          {hovered
            ? `${hovered.count} contribution${hovered.count === 1 ? "" : "s"} · ${formatFullDate(hovered.date)}`
            : "Hover or focus a cell to inspect daily activity"}
        </span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className={`h-3 w-3 rounded-[3px] border ${LEVEL_COLORS[lvl]}`}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
