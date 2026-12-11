import { describe, expect, it } from "vitest";
import { pulseToSession } from "@/lib/pulse/to-session";
import type { PulseResponse } from "@/lib/pulse/schema";

const sample: PulseResponse = {
  features: [
    { id: "permissions", label: "Permissions", confidence: 0.9 },
    { id: "automations", label: "Automations", confidence: 0.7 },
  ],
  friction: { detected: true, moment: "SCIM unclear", kgGap: true },
  competitors: [{ name: "Notion", context: "permissions compare" }],
  recommendation: {
    title: "Clarify SCIM",
    rationale: "Trial blocker",
    owner: "Product",
  },
};

describe("pulseToSession", () => {
  it("maps a Pulse response into a DemoSession", () => {
    const session = pulseToSession(sample);
    expect(session.features).toEqual(["permissions", "automations"]);
    expect(session.frictionEvents).toHaveLength(1);
    expect(session.frictionEvents[0]?.kgGap).toBe(true);
    expect(session.competitors[0]?.name).toBe("Notion");
    expect(session.outcome).toBe("trial");
  });
});
