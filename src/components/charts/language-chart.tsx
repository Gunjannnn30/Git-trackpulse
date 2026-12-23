"use client";

import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { getLanguageColor } from "@/lib/format";

export interface LanguageSlice {
  name: string;
  value: number;
  color: string;
}

export function LanguageChart({
  data,
  height = 220,
}: {
  data: LanguageSlice[];
  height?: number;
}) {
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-line text-sm text-ink-muted"
        style={{ height }}
      >
        No language breakdown available.
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="w-full sm:w-44" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.color || getLanguageColor(entry.name)}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "var(--bg-surface)",
                borderColor: "var(--border-line)",
                borderRadius: "0.75rem",
                fontSize: "12px",
                color: "var(--text-ink)",
              }}
              formatter={(value: number) => [
                `${((value / total) * 100).toFixed(1)}%`,
                "Share",
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="grid w-full flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
        {data.slice(0, 8).map((item) => {
          const pct = ((item.value / total) * 100).toFixed(1);
          return (
            <li
              key={item.name}
              className="flex items-center justify-between gap-2 rounded-lg border border-line/70 bg-surface-elevated/40 px-3 py-1.5 text-xs"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate font-medium text-ink">
                  {item.name}
                </span>
              </span>
              <span className="font-mono text-ink-muted tabular-nums">
                {pct}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
