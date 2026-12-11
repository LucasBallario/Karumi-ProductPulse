"use client";

import { useState, type ReactNode } from "react";
import { LivePulsePanel } from "@/components/live-pulse/LivePulsePanel";

type DashboardShellProps = {
  header: ReactNode;
  left: ReactNode;
};

export function DashboardShell({ header, left }: DashboardShellProps) {
  const [hasResult, setHasResult] = useState(false);

  return (
    <main
      className={
        hasResult
          ? "page-shell"
          : "page-shell lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden"
      }
    >
      <div
        className={
          hasResult
            ? "mx-auto max-w-[1400px] px-4 py-6 md:px-8 md:py-8"
            : "mx-auto flex min-h-0 w-full max-w-[1400px] flex-1 flex-col px-4 py-6 md:px-8 md:py-8"
        }
      >
        <div className="shrink-0">{header}</div>
        <div
          className={
            hasResult
              ? "mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]"
              : "mt-6 grid gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[1.4fr_1fr]"
          }
        >
          <div
            className={
              hasResult
                ? "space-y-4"
                : "scroll-quiet space-y-4 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain"
            }
          >
            {left}
          </div>
          <div
            className={
              hasResult
                ? "lg:sticky lg:top-6 lg:self-start"
                : "lg:min-h-0 lg:self-start"
            }
          >
            <LivePulsePanel onResultChange={setHasResult} />
          </div>
        </div>
      </div>
    </main>
  );
}
