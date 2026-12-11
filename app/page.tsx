import { AppHeader } from "@/components/AppHeader";
import { CompetitiveIntel } from "@/components/dashboard/CompetitiveIntel";
import { ConversionStrip } from "@/components/dashboard/ConversionStrip";
import { FeatureSignal } from "@/components/dashboard/FeatureSignal";
import { FrictionMap } from "@/components/dashboard/FrictionMap";
import { KpiStrip } from "@/components/dashboard/KpiStrip";
import { DashboardShell } from "@/components/DashboardShell";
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
    <DashboardShell
      header={<AppHeader demos={kpis.demos} />}
      left={
        <>
          <KpiStrip {...kpis} />
          <FeatureSignal rows={features} />
          <div className="grid gap-4 md:grid-cols-2">
            <FrictionMap rows={friction} />
            <CompetitiveIntel rows={competitors} />
          </div>
          <ConversionStrip rows={conversion} />
        </>
      }
    />
  );
}
