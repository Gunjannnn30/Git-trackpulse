"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrafficPoint } from "@/lib/types";
import { formatShortDate } from "@/lib/format";

export function TrafficChart({
  data,
  height = 280,
}: {
  data: TrafficPoint[];
  height?: number;
}) {
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-line bg-surface-elevated/40 px-4 text-center text-sm text-ink-muted"
        style={{ height }}
      >
        No traffic history yet. Connect a GitHub PAT with <code className="mx-1 rounded bg-surface px-1.5 py-0.5 font-mono text-xs">repo</code> scope in Settings to capture and archive views &amp; clones permanently.
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="tpViewsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="tpClonesGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-line)"
            vertical={false}
          />
          <XAxis
            dataKey="date"
            tickFormatter={formatShortDate}
            stroke="var(--text-muted)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
          />
          <YAxis
            stroke="var(--text-muted)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "var(--bg-surface)",
              borderColor: "var(--border-line)",
              borderRadius: "0.75rem",
              fontSize: "12px",
              color: "var(--text-ink)",
            }}
            labelFormatter={(label) => formatShortDate(String(label))}
          />
          <Area
            type="monotone"
            dataKey="views"
            name="Views"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#tpViewsGrad)"
          />
          <Area
            type="monotone"
            dataKey="clones"
            name="Clones"
            stroke="#06b6d4"
            strokeWidth={2}
            fill="url(#tpClonesGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
