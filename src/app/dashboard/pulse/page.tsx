"use client";

import React, { useMemo } from "react";
import { useTrackPulse } from "@/components/trackpulse-provider";
import { computeArchetype } from "@/lib/archetype";
import { ShareCardCanvas } from "@/components/pulse/share-card-canvas";
import { Badge } from "@/components/ui/badge";

export default function PulseCardPage() {
  const { snapshot } = useTrackPulse();
  const archetype = useMemo(() => computeArchetype(snapshot), [snapshot]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Developer Pulse Card
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Synthesized archetype and exportable 1200×630 PNG snapshot for
            GitHub READMEs, portfolios, or social posts.
          </p>
        </div>
        <Badge tone="pulse">{archetype.rankLabel}</Badge>
      </div>

      <ShareCardCanvas snapshot={snapshot} archetype={archetype} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {archetype.metrics.map((m) => (
          <div key={m.label} className="surface-card flex flex-col gap-2 p-4">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>{m.label}</span>
              <span className="font-mono font-semibold text-ink tabular-nums">
                {m.score}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-elevated">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${m.score}%`,
                  backgroundColor: archetype.accent,
                }}
              />
            </div>
            <span className="font-mono text-[11px] text-ink-muted">{m.raw}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
