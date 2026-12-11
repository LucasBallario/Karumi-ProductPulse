export const ATLAS_FEATURES = [
  { id: "bases", label: "Bases" },
  { id: "views", label: "Views" },
  { id: "interfaces", label: "Interfaces" },
  { id: "automations", label: "Automations" },
  { id: "permissions", label: "Permissions" },
  { id: "integrations", label: "Integrations" },
  { id: "forms", label: "Forms" },
  { id: "sync", label: "Sync" },
] as const;

export type FeatureId = (typeof ATLAS_FEATURES)[number]["id"];

export function getFeatureLabel(id: FeatureId): string {
  const hit = ATLAS_FEATURES.find((f) => f.id === id);
  if (!hit) throw new Error(`Unknown feature: ${id}`);
  return hit.label;
}
