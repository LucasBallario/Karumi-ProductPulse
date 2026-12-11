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
import type { DemoSession } from "@/lib/types";
import sessionsJson from "@/data/sessions.json";

const sessions = sessionsJson as DemoSession[];

export default function Home() {
  const kpis = computeKpis(sessions);
  const features = rankFeatures(sessions);
  const friction = summarizeFriction(sessions);
  const competitors = summarizeCompetitors(sessions);
  const conversion = conversionByFeature(sessions);

  return (
    <main className="min-h-screen bg-[var(--color-surface)]">
      <div className="mx-auto max-w-[1400px] px-4 py-6 md:px-8 md:py-8">
        <AppHeader demos={kpis.demos} />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            <KpiStrip {...kpis} />
            <FeatureSignal rows={features} />
            <div className="grid gap-4 md:grid-cols-2">
              <FrictionMap rows={friction} />
              <CompetitiveIntel rows={competitors} />
            </div>
            <ConversionStrip rows={conversion} />
          </div>
          <div className="lg:sticky lg:top-6 lg:self-start">
            <LivePulsePanel />
          </div>
        </div>
      </div>
    </main>
  );
}
