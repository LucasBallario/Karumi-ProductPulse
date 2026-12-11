import { describe, expect, it } from "vitest";
import { ATLAS_FEATURES, getFeatureLabel } from "@/lib/taxonomy";

describe("Atlas taxonomy", () => {
  it("exposes eight product modules", () => {
    expect(ATLAS_FEATURES).toHaveLength(8);
    expect(ATLAS_FEATURES.map((f) => f.id)).toEqual([
      "bases",
      "views",
      "interfaces",
      "automations",
      "permissions",
      "integrations",
      "forms",
      "sync",
    ]);
  });

  it("resolves labels", () => {
    expect(getFeatureLabel("permissions")).toBe("Permissions");
  });
});
