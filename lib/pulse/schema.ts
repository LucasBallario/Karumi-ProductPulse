import { z } from "zod";
import { ATLAS_FEATURES } from "@/lib/taxonomy";

const featureIds = ATLAS_FEATURES.map((f) => f.id) as [
  (typeof ATLAS_FEATURES)[number]["id"],
  ...(typeof ATLAS_FEATURES)[number]["id"][],
];

export const pulseRequestSchema = z.object({
  text: z.string().trim().min(20).max(8000),
});

export const pulseResponseSchema = z.object({
  features: z.array(
    z.object({
      id: z.enum(featureIds),
      label: z.string(),
      confidence: z.number().min(0).max(1),
    }),
  ),
  friction: z.object({
    detected: z.boolean(),
    moment: z.string(),
    kgGap: z.boolean(),
  }),
  competitors: z.array(
    z.object({
      name: z.string(),
      context: z.string(),
    }),
  ),
  recommendation: z.object({
    title: z.string(),
    rationale: z.string(),
    owner: z.enum(["Product", "Marketing", "Sales"]),
  }),
});

export type PulseResponse = z.infer<typeof pulseResponseSchema>;

export function emptyPulseResponse(): PulseResponse {
  return {
    features: [],
    friction: { detected: false, moment: "", kgGap: false },
    competitors: [],
    recommendation: {
      title: "Could not classify this transcript",
      rationale:
        "The model returned an unexpected shape after a repair attempt. Try a shorter excerpt or another sample.",
      owner: "Product",
    },
  };
}
