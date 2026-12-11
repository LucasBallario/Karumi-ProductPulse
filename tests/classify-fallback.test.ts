import { describe, expect, it } from "vitest";
import { classifyTranscript, truncatePulseText } from "@/lib/pulse/classify";

describe("classifyTranscript", () => {
  it("truncates long input", () => {
    expect(truncatePulseText("a".repeat(9000)).length).toBe(8000);
  });

  it("repairs invalid JSON then returns valid payload", async () => {
    let calls = 0;
    const result = await classifyTranscript("Prospect asks about SSO and SCIM for Okta groups in detail.", async () => {
      calls += 1;
      if (calls === 1) return "{not-json";
      return JSON.stringify({
        features: [
          { id: "permissions", label: "Permissions", confidence: 0.88 },
        ],
        friction: { detected: true, moment: "SCIM unclear", kgGap: true },
        competitors: [],
        recommendation: {
          title: "Add SCIM to Product Brain",
          rationale: "Repeated enterprise ask",
          owner: "Product",
        },
      });
    });

    expect(calls).toBe(2);
    expect(result.features[0]?.id).toBe("permissions");
  });
});
