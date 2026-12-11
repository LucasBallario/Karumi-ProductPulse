import { describe, expect, it } from "vitest";
import sessions from "@/data/sessions.json";
import { ATLAS_FEATURES } from "@/lib/taxonomy";
import type { DemoSession } from "@/lib/types";

const ids = new Set(ATLAS_FEATURES.map((f) => f.id));

describe("sessions corpus", () => {
  it("has exactly 96 sessions with valid feature ids", () => {
    const data = sessions as DemoSession[];
    expect(data).toHaveLength(96);
    for (const session of data) {
      expect(session.features.length).toBeGreaterThan(0);
      for (const id of session.features) {
        expect(ids.has(id)).toBe(true);
      }
    }
  });
});
