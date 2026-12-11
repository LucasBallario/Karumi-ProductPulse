import type { PulseResponse } from "@/lib/pulse/schema";
import type { DemoSession, FeatureId } from "@/lib/types";

let liveSeq = 0;

export function pulseToSession(pulse: PulseResponse): DemoSession {
  liveSeq += 1;
  const featureIds = [
    ...new Set(pulse.features.map((f) => f.id)),
  ] as FeatureId[];

  const primary = featureIds[0];
  const quotes =
    primary != null
      ? [
          {
            featureId: primary,
            text:
              pulse.friction.detected && pulse.friction.moment
                ? pulse.friction.moment
                : pulse.recommendation.title,
          },
        ]
      : [];

  return {
    id: `live-${Date.now()}-${liveSeq}`,
    date: new Date().toISOString().slice(0, 10),
    durationMinutes: 11,
    persona: "Live Pulse · pasted transcript",
    outcome: "trial",
    features: featureIds.length > 0 ? featureIds : ["permissions"],
    frictionEvents: pulse.friction.detected
      ? [
          {
            moment: pulse.friction.moment || "Friction detected in Live Pulse",
            kgGap: pulse.friction.kgGap,
          },
        ]
      : [],
    competitors: pulse.competitors.map((c) => ({
      name: c.name,
      context: c.context,
    })),
    quotes,
  };
}
