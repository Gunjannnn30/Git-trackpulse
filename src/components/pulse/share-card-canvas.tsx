"use client";

import React, { useEffect, useRef } from "react";
import { Download } from "lucide-react";
import type { DeveloperArchetype } from "@/lib/archetype";
import type { ProfileSnapshot } from "@/lib/types";
import { formatCompact } from "@/lib/format";

export function ShareCardCanvas({
  snapshot,
  archetype,
}: {
  snapshot: ProfileSnapshot;
  archetype: DeveloperArchetype;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 1200;
    const h = 630;
    canvas.width = w;
    canvas.height = h;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#090d11");
    bg.addColorStop(0.55, "#0f1722");
    bg.addColorStop(1, "#091716");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial glow
    const glow = ctx.createRadialGradient(980, 120, 40, 980, 120, 420);
    glow.addColorStop(0, `${archetype.accent}44`);
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Dot grid
    ctx.fillStyle = "rgba(148,163,184,0.12)";
    for (let x = 40; x < w; x += 36) {
      for (let y = 40; y < h; y += 36) {
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Outer border
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    // Brand mark
    ctx.fillStyle = "#10b981";
    ctx.font = "700 26px system-ui, sans-serif";
    ctx.fillText("TRACKPULSE", 72, 92);

    ctx.fillStyle = "#8b9bb0";
    ctx.font = "500 20px ui-monospace, monospace";
    ctx.fillText(archetype.rankLabel.toUpperCase(), w - 390, 92);

    // Archetype title
    ctx.fillStyle = archetype.accent;
    ctx.font = "600 22px ui-monospace, monospace";
    ctx.fillText(`@${snapshot.profile.login}`, 72, 168);

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "700 60px system-ui, sans-serif";
    ctx.fillText(archetype.title, 72, 238);

    ctx.fillStyle = "#9fb0c4";
    ctx.font = "400 24px system-ui, sans-serif";
    ctx.fillText(archetype.tagline, 72, 286);

    // Metric pills row
    const totalStars = snapshot.repos.reduce(
      (s, r) => s + r.stargazers_count,
      0
    );
    const stats = [
      { label: "STARS", value: formatCompact(totalStars) },
      { label: "FOLLOWERS", value: formatCompact(snapshot.profile.followers) },
      { label: "REPOSITORIES", value: String(snapshot.repos.length) },
    ];

    stats.forEach((st, idx) => {
      const bx = 72 + idx * 210;
      const by = 335;
      ctx.fillStyle = "rgba(20, 28, 38, 0.9)";
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, 186, 98, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#8b9bb0";
      ctx.font = "600 14px ui-monospace, monospace";
      ctx.fillText(st.label, bx + 20, by + 34);

      ctx.fillStyle = "#f1f5f9";
      ctx.font = "700 36px system-ui, sans-serif";
      ctx.fillText(st.value, bx + 20, by + 76);
    });

    // Right side metric bars
    archetype.metrics.forEach((m, idx) => {
      const y = 338 + idx * 46;
      const barX = 740;
      const barW = 380;

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 15px ui-monospace, monospace";
      ctx.fillText(m.label, barX, y);

      ctx.fillStyle = "#8b9bb0";
      ctx.font = "500 14px ui-monospace, monospace";
      ctx.fillText(`${m.score}`, barX + barW - 30, y);

      ctx.fillStyle = "#1f2a38";
      ctx.beginPath();
      ctx.roundRect(barX, y + 10, barW, 12, 6);
      ctx.fill();

      ctx.fillStyle = archetype.accent;
      ctx.beginPath();
      ctx.roundRect(barX, y + 10, Math.max(12, (barW * m.score) / 100), 12, 6);
      ctx.fill();
    });

    // Footer line
    ctx.fillStyle = "#64748b";
    ctx.font = "500 16px ui-monospace, monospace";
    ctx.fillText(
      `Snapshot captured ${new Date(snapshot.capturedAt).toISOString().slice(0, 10)} · Git-trackpulse`,
      72,
      568
    );
  }, [snapshot, archetype]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `trackpulse-${snapshot.profile.login}.png`;
    a.click();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-2xl border border-line bg-canvas shadow-2xl">
        <canvas
          ref={canvasRef}
          className="h-auto w-full"
          aria-label={`Shareable TrackPulse developer card for ${snapshot.profile.login}`}
        />
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-xl bg-pulse px-4 py-2.5 text-sm font-semibold text-canvas transition-opacity hover:opacity-90"
        >
          <Download className="h-4 w-4" />
          Download PNG Card
        </button>
      </div>
    </div>
  );
}
