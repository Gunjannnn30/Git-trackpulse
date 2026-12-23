import React from "react";
import { cn } from "@/lib/format";

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill="#0f151c" />
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          stroke="#10b981"
          strokeOpacity="0.45"
          strokeWidth="2.5"
        />
        <path
          d="M12 34h10l5-14 8 24 6-14 4 4h7"
          stroke="#10b981"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="52" cy="34" r="4" fill="#06b6d4" />
      </svg>
      {showText && (
        <span className="font-display text-lg font-bold tracking-tight text-ink">
          Track<span className="text-pulse">Pulse</span>
        </span>
      )}
    </span>
  );
}
