import { describe, expect, it } from "vitest";
import {
  emptyPulseResponse,
  pulseRequestSchema,
  pulseResponseSchema,
} from "@/lib/pulse/schema";

describe("pulse schemas", () => {
  it("accepts valid request text", () => {
    const parsed = pulseRequestSchema.safeParse({
      text: "x".repeat(20),
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects short text", () => {
    const parsed = pulseRequestSchema.safeParse({ text: "too short" });
    expect(parsed.success).toBe(false);
  });

  it("requires recommendation on response", () => {
    const parsed = pulseResponseSchema.safeParse({
      features: [],
      friction: { detected: false, moment: "", kgGap: false },
      competitors: [],
    });
    expect(parsed.success).toBe(false);
  });

  it("parses a full valid response", () => {
    const parsed = pulseResponseSchema.safeParse({
      features: [
        { id: "permissions", label: "Permissions", confidence: 0.9 },
      ],
      friction: { detected: true, moment: "SCIM unclear", kgGap: true },
      competitors: [{ name: "Notion", context: "permission model" }],
      recommendation: {
        title: "Document SCIM in Product Brain",
        rationale: "Repeated enterprise asks",
        owner: "Product",
      },
    });
    expect(parsed.success).toBe(true);
  });

  it("emptyPulseResponse matches schema", () => {
    expect(pulseResponseSchema.safeParse(emptyPulseResponse()).success).toBe(
      true,
    );
  });
});
