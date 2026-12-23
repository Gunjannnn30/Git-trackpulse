"use client";

import React, { useMemo } from "react";
import { Calendar, Flame, TrendingUp, Zap } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTrackPulse } from "@/components/trackpulse-provider";
import { KpiCard } from "@/components/ui/kpi-card";
import { ContributionHeatmap } from "@/components/charts/contribution-heatmap";
import { calculateStreaks } from "@/lib/snapshot-engine";
import { formatCompact } from "@/lib/format";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ContributionsPage() {
  const { snapshot } = useTrackPulse();

  const stats = useMemo(
    () => calculateStreaks(snapshot.contributions),
    [snapshot.contributions]
  );

  const weekdayData = useMemo(() => {
    const totals = [0, 0, 0, 0, 0, 0, 0];
    for (const d of snapshot.contributions) {
      const idx = new Date(`${d.date}T12:00:00Z`).getUTCDay();
      totals[idx] += d.count;
    }
    return WEEKDAYS.map((day, idx) => ({ day, count: totals[idx] }));
  }, [snapshot.contributions]);

  const peakDay = useMemo(() => {
    return weekdayData.reduce(
      (best, cur) => (cur.count > best.count ? cur : best),
      weekdayData[0]
    );
  }, [weekdayData]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Contributions &amp; Shipping Rhythm
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Annual activity calendar, streak velocity, and weekday commit cadence
          for @{snapshot.profile.login}.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Annual Total"
          value={formatCompact(stats.total)}
          hint="Across past 365 days"
          icon={<Zap className="h-4 w-4" />}
          accent="pulse"
        />
        <KpiCard
          label="Current Streak"
          value={`${stats.current}d`}
          hint="Consecutive active days"
          icon={<Flame className="h-4 w-4" />}
          accent="warn"
        />
        <KpiCard
          label="Longest Streak"
          value={`${stats.longest}d`}
          hint="Best run in past year"
          icon={<TrendingUp className="h-4 w-4" />}
          accent="signal"
        />
        <KpiCard
          label="Active Days"
          value={stats.activeDays}
          hint={`Peak day: ${peakDay?.day ?? "—"}`}
          icon={<Calendar className="h-4 w-4" />}
          accent="default"
        />
      </section>

      <section className="surface-card flex flex-col gap-4 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            52-Week Heatmap
          </h2>
          <p className="text-xs text-ink-muted">
            Interactive grid — hover or focus any tile to inspect exact daily
            output.
          </p>
        </div>
        <ContributionHeatmap days={snapshot.contributions} />
      </section>

      <section className="surface-card flex flex-col gap-4 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Weekly Cadence
          </h2>
          <p className="text-xs text-ink-muted">
            Total contributions grouped by day of week
          </p>
        </div>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={weekdayData}
              margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-line)"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                stroke="var(--text-muted)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--text-muted)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(16,185,129,0.08)" }}
                contentStyle={{
                  background: "var(--bg-surface)",
                  borderColor: "var(--border-line)",
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                  color: "var(--text-ink)",
                }}
              />
              <Bar
                dataKey="count"
                name="Contributions"
                fill="#10b981"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
