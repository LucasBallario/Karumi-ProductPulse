"use client";

import type { ReactNode } from "react";
import { LivePulsePanel } from "@/components/live-pulse/LivePulsePanel";

type DashboardShellProps = {
  header: ReactNode;
  left: ReactNode;
};

export function DashboardShell({ header, left }: DashboardShellProps) {
  return (
    <main className="page-shell lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden">
      <div className="mx-auto flex min-h-0 w-full max-w-[1400px] flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
        <div className="shrink-0">{header}</div>
        <div className="mt-6 grid flex-1 gap-6 lg:min-h-0 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4 lg:min-h-0 lg:overflow-y-auto lg:overscroll-y-contain scroll-quiet">
            {left}
          </div>
          <div className="lg:min-h-0 lg:overflow-y-auto lg:overscroll-y-contain scroll-quiet">
            <LivePulsePanel />
          </div>
        </div>
      </div>
    </main>
  );
}
