import { describe, expect, it } from "vitest";
import {
  computeKpis,
  conversionByFeature,
  rankFeatures,
  summarizeCompetitors,
  summarizeFriction,
} from "@/lib/aggregates";
import { miniSessions } from "./fixtures/mini-sessions";

describe("aggregates", () => {
  it("computes KPIs", () => {
    const kpis = computeKpis(miniSessions);
    expect(kpis.demos).toBe(4);
    expect(kpis.uniqueSignals).toBe(4);
    expect(kpis.frictionAlerts).toBe(2);
    expect(kpis.trialRate).toBe(0.5);
  });

  it("ranks features by mention count", () => {
    const ranked = rankFeatures(miniSessions);
    expect(ranked[0]?.id).toBe("permissions");
    expect(ranked[0]?.count).toBe(2);
    expect(ranked[0]?.quotes.length).toBeGreaterThan(0);
  });

  it("groups friction moments", () => {
    const friction = summarizeFriction(miniSessions);
    expect(friction).toHaveLength(2);
    expect(friction.some((f) => f.kgGap)).toBe(true);
  });

  it("tallies competitors", () => {
    const comps = summarizeCompetitors(miniSessions);
    expect(comps.map((c) => c.name)).toEqual(["Notion", "Monday"]);
  });

  it("computes conversion lift vs baseline", () => {
    const rows = conversionByFeature(miniSessions);
    const permissions = rows.find((r) => r.id === "permissions");
    expect(permissions).toBeDefined();
    expect(permissions!.liftVsBaseline).toBeGreaterThan(1);
  });
});
