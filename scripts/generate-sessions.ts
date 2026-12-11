import { writeFileSync } from "fs";
import path from "path";
import { ATLAS_FEATURES, type FeatureId } from "../lib/taxonomy";
import type { DemoSession, Outcome } from "../lib/types";

function mulberry32(seed: number) {
  return function next() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261211);

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(rand() * items.length)]!;
}

function pickWeighted(ids: FeatureId[], weights: number[]): FeatureId {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < ids.length; i++) {
    r -= weights[i]!;
    if (r <= 0) return ids[i]!;
  }
  return ids[ids.length - 1]!;
}

const personas = [
  "Ops lead · Series B SaaS",
  "IT admin · Mid-market",
  "RevOps · Growth stage",
  "Founder · Early stage",
  "Security lead · Enterprise",
  "Product manager · Scale-up",
  "CS leader · B2B SaaS",
  "Data lead · Marketplace",
];

const competitors = [
  { name: "Notion", contexts: ["Comparing workspaces to Notion", "Leaving Notion for richer data"] },
  { name: "Monday", contexts: ["Already automating in Monday", "Evaluating Monday vs Atlas boards"] },
  { name: "Coda", contexts: ["Coda docs feel close but weaker on sync", "Team likes Coda packs"] },
  { name: "Smartsheet", contexts: ["Smartsheet for Gantt, Atlas for ops", "Migrating from Smartsheet grids"] },
];

const quoteBank: Record<FeatureId, string[]> = {
  bases: [
    "How many bases can one workspace hold?",
    "Can we template bases for each customer?",
  ],
  views: [
    "How many views can one base hold?",
    "Do filtered views stay live for stakeholders?",
  ],
  interfaces: [
    "Can end users get a clean interface without seeing the grid?",
    "Do interfaces support role-based layouts?",
  ],
  automations: [
    "Can automations fire on linked-record changes?",
    "Does this replace our Monday automations?",
  ],
  permissions: [
    "Can we do row-level permissions for contractors?",
    "We need SSO before we roll this out.",
    "Is SCIM available for group sync?",
  ],
  integrations: [
    "Is there a native Salesforce sync?",
    "How fresh is the Slack notification data?",
  ],
  forms: [
    "Can external partners submit via forms without seats?",
    "Do forms support conditional fields?",
  ],
  sync: [
    "How reliable is two-way sync with our warehouse?",
    "What happens if sync conflicts on the same row?",
  ],
};

const frictionBank = [
  { moment: "Asked twice how SCIM sync works", kgGap: true },
  { moment: "Confused by automation trigger UI", kgGap: false },
  { moment: "Agent hedged on row-level permissions", kgGap: true },
  { moment: "Prospect interrupted during Interfaces tour", kgGap: false },
  { moment: "No clear answer on warehouse conflict resolution", kgGap: true },
  { moment: "Reprompted about Salesforce field mapping", kgGap: true },
];

const outcomes: Outcome[] = ["trial", "meeting", "lost", "nurture"];
const featureIds = ATLAS_FEATURES.map((f) => f.id);
const weights = [8, 10, 7, 16, 18, 9, 6, 8];

const sessions: DemoSession[] = [];

for (let i = 0; i < 96; i++) {
  const featureCount = 1 + Math.floor(rand() * 3);
  const features: FeatureId[] = [];
  while (features.length < featureCount) {
    const id = pickWeighted(featureIds, weights);
    if (!features.includes(id)) features.push(id);
  }

  const primary = features[0]!;
  const quotes = [
    {
      featureId: primary,
      text: pick(quoteBank[primary]),
    },
  ];
  if (rand() > 0.55 && features[1]) {
    quotes.push({
      featureId: features[1],
      text: pick(quoteBank[features[1]]),
    });
  }

  const frictionEvents =
    rand() > 0.55 ? [pick(frictionBank)] : rand() > 0.85 ? [pick(frictionBank), pick(frictionBank)] : [];

  const comps =
    rand() > 0.62
      ? (() => {
          const c = pick(competitors);
          return [{ name: c.name, context: pick(c.contexts) }];
        })()
      : [];

  const day = 1 + Math.floor(rand() * 28);
  const month = rand() > 0.5 ? 11 : 12;
  const outcome =
    features.includes("permissions") && rand() > 0.35
      ? "trial"
      : pick(outcomes);

  sessions.push({
    id: `atlas-${String(i + 1).padStart(3, "0")}`,
    date: `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    durationMinutes: 8 + Math.floor(rand() * 28),
    persona: pick(personas),
    outcome,
    features,
    frictionEvents,
    competitors: comps,
    quotes,
  });
}

const out = path.join(process.cwd(), "data", "sessions.json");
writeFileSync(out, JSON.stringify(sessions, null, 2) + "\n");
console.log(`Wrote ${sessions.length} sessions to ${out}`);
