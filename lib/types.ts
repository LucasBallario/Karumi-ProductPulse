import type { FeatureId } from "./taxonomy";

export type { FeatureId };

export type Outcome = "trial" | "meeting" | "lost" | "nurture";

export type FrictionEvent = {
  moment: string;
  kgGap: boolean;
};

export type CompetitorMention = {
  name: string;
  context: string;
};

export type DemoSession = {
  id: string;
  date: string;
  durationMinutes: number;
  persona: string;
  outcome: Outcome;
  features: FeatureId[];
  frictionEvents: FrictionEvent[];
  competitors: CompetitorMention[];
  quotes: { featureId: FeatureId; text: string }[];
};
