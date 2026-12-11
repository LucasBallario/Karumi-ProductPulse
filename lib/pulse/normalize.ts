import { ATLAS_FEATURES, getFeatureLabel, type FeatureId } from "@/lib/taxonomy";

const FEATURE_IDS = new Set(ATLAS_FEATURES.map((f) => f.id));

function asBoolean(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const v = value.trim().toLowerCase();
    if (v === "true" || v === "yes" || v === "1") return true;
    if (v === "false" || v === "no" || v === "0") return false;
  }
  if (typeof value === "number") return value !== 0;
  return fallback;
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (value == null) return fallback;
  return String(value);
}

function asConfidence(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return 0.5;
  if (n > 1 && n <= 100) return Math.min(1, n / 100);
  return Math.min(1, Math.max(0, n));
}

function normalizeFeatureId(raw: unknown): FeatureId | null {
  const id = asString(raw).trim().toLowerCase().replace(/\s+/g, "_");
  if (FEATURE_IDS.has(id as FeatureId)) return id as FeatureId;

  const byLabel = ATLAS_FEATURES.find(
    (f) => f.label.toLowerCase() === asString(raw).trim().toLowerCase(),
  );
  return byLabel?.id ?? null;
}

function normalizeOwner(raw: unknown): "Product" | "Marketing" | "Sales" {
  const v = asString(raw).trim().toLowerCase();
  if (v.startsWith("market")) return "Marketing";
  if (v.startsWith("sale")) return "Sales";
  return "Product";
}

/** Coerce messy LLM JSON into the Pulse response shape before zod. */
export function normalizePulsePayload(input: unknown): unknown {
  if (!input || typeof input !== "object") return input;
  const raw = input as Record<string, unknown>;

  const featuresIn = Array.isArray(raw.features) ? raw.features : [];
  const features = featuresIn
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const id = normalizeFeatureId(row.id ?? row.featureId ?? row.name);
      if (!id) return null;
      return {
        id,
        label: asString(row.label) || getFeatureLabel(id),
        confidence: asConfidence(row.confidence ?? row.score),
      };
    })
    .filter(Boolean);

  const frictionRaw =
    raw.friction && typeof raw.friction === "object"
      ? (raw.friction as Record<string, unknown>)
      : {};

  const competitorsIn = Array.isArray(raw.competitors) ? raw.competitors : [];
  const competitors = competitorsIn
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const name = asString(row.name ?? row.competitor).trim();
      if (!name) return null;
      return {
        name,
        context: asString(row.context ?? row.why ?? row.reason),
      };
    })
    .filter(Boolean);

  const recRaw =
    raw.recommendation && typeof raw.recommendation === "object"
      ? (raw.recommendation as Record<string, unknown>)
      : {};

  return {
    features,
    friction: {
      detected: asBoolean(
        frictionRaw.detected ?? frictionRaw.hasFriction,
        false,
      ),
      moment: asString(frictionRaw.moment ?? frictionRaw.description),
      kgGap: asBoolean(frictionRaw.kgGap ?? frictionRaw.kg_gap, false),
    },
    competitors,
    recommendation: {
      title: asString(recRaw.title || "Refine product knowledge for this ask"),
      rationale: asString(
        recRaw.rationale ?? recRaw.reason ?? "Derived from the transcript.",
      ),
      owner: normalizeOwner(recRaw.owner ?? recRaw.team),
    },
  };
}
