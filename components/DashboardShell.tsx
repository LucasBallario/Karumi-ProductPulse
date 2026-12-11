"use client";

import { useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { CompetitiveIntel } from "@/components/dashboard/CompetitiveIntel";
import { ConversionStrip } from "@/components/dashboard/ConversionStrip";
import { FeatureSignal } from "@/components/dashboard/FeatureSignal";
import { FrictionMap } from "@/components/dashboard/FrictionMap";
import { KpiStrip } from "@/components/dashboard/KpiStrip";
import { LivePulsePanel } from "@/components/live-pulse/LivePulsePanel";
import {
  computeKpis,
  conversionByFeature,
  rankFeatures,
  summarizeCompetitors,
  summarizeFriction,
} from "@/lib/aggregates";
import { pulseToSession } from "@/lib/pulse/to-session";
import type { PulseResponse } from "@/lib/pulse/schema";
import type { DemoSession } from "@/lib/types";

type DashboardShellProps = {
  sessions: DemoSession[];
};

export function DashboardShell({ sessions }: DashboardShellProps) {
  const [liveSessions, setLiveSessions] = useState<DemoSession[]>([]);
  const [pulseTick, setPulseTick] = useState(0);

  const allSessions = useMemo(
    () => [...sessions, ...liveSessions],
    [sessions, liveSessions],
  );

  const kpis = useMemo(() => computeKpis(allSessions), [allSessions]);
  const features = useMemo(() => rankFeatures(allSessions), [allSessions]);
  const friction = useMemo(() => summarizeFriction(allSessions), [allSessions]);
  const competitors = useMemo(
    () => summarizeCompetitors(allSessions),
    [allSessions],
  );
  const conversion = useMemo(
    () => conversionByFeature(allSessions),
    [allSessions],
  );

  function handleClassified(pulse: PulseResponse) {
    setLiveSessions((prev) => [...prev, pulseToSession(pulse)]);
    setPulseTick((n) => n + 1);
  }

  return (
    <main className="page-shell lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden">
      <div className="mx-auto flex min-h-0 w-full max-w-[1400px] flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
        <div className="shrink-0">
          <AppHeader demos={kpis.demos} />
        </div>
        <div className="mt-6 grid flex-1 gap-6 lg:min-h-0 lg:grid-cols-[1.4fr_1fr]">
          <div className="scroll-quiet space-y-4 lg:min-h-0 lg:overflow-y-auto lg:overscroll-y-contain">
            {liveSessions.length > 0 && (
              <div
                key={pulseTick}
                className="kpi-flash rounded-[8px] border border-[#f6cdb8] bg-[#fff1e8] px-3 py-2 text-sm text-[var(--color-accent)]"
              >
                Live update · +{liveSessions.length} demo
                {liveSessions.length === 1 ? "" : "s"} from Pulse (session-only)
              </div>
            )}
            <KpiStrip key={`kpi-${pulseTick}`} {...kpis} />
            <FeatureSignal key={`feat-${pulseTick}`} rows={features} />
            <div className="grid gap-4 md:grid-cols-2">
              <FrictionMap key={`fric-${pulseTick}`} rows={friction} />
              <CompetitiveIntel key={`comp-${pulseTick}`} rows={competitors} />
            </div>
            <ConversionStrip key={`conv-${pulseTick}`} rows={conversion} />
          </div>
          <div className="scroll-quiet lg:min-h-0 lg:overflow-y-auto lg:overscroll-y-contain">
            <LivePulsePanel onClassified={handleClassified} />
          </div>
        </div>
      </div>
    </main>
  );
}
