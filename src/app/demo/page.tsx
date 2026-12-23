"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTrackPulse } from "@/components/trackpulse-provider";

export default function DemoEntryPage() {
  const router = useRouter();
  const { loadDemo } = useTrackPulse();

  useEffect(() => {
    loadDemo();
    router.replace("/dashboard");
  }, [loadDemo, router]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas text-sm text-ink-muted">
      Loading TrackPulse demo workspace…
    </div>
  );
}
