import { describe, expect, it } from "vitest";
import { normalizePulsePayload } from "@/lib/pulse/normalize";
import { pulseResponseSchema } from "@/lib/pulse/schema";

describe("normalizePulsePayload", () => {
  it("coerces messy LLM output into a valid PulseResponse", () => {
    const normalized = normalizePulsePayload({
      features: [
        { id: "Permissions", label: "", confidence: "86" },
        { id: "automations", confidence: 0.7 },
      ],
      friction: { detected: "true", moment: "SCIM unclear", kg_gap: true },
      competitors: [{ name: "Notion", why: "permission model" }],
      recommendation: {
        title: "Document SCIM",
        rationale: "Enterprise blocker",
        owner: "product",
      },
    });

    const parsed = pulseResponseSchema.safeParse(normalized);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.features[0]?.id).toBe("permissions");
    expect(parsed.data.features[0]?.confidence).toBe(0.86);
    expect(parsed.data.friction.kgGap).toBe(true);
    expect(parsed.data.competitors[0]?.context).toBe("permission model");
    expect(parsed.data.recommendation.owner).toBe("Product");
  });
});
