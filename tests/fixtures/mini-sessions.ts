import type { DemoSession } from "@/lib/types";

export const miniSessions: DemoSession[] = [
  {
    id: "s1",
    date: "2026-11-20",
    durationMinutes: 14,
    persona: "Ops lead · Series B SaaS",
    outcome: "trial",
    features: ["permissions", "automations"],
    frictionEvents: [
      { moment: "Asked twice how SCIM sync works", kgGap: true },
    ],
    competitors: [
      { name: "Notion", context: "Comparing permission models to Notion" },
    ],
    quotes: [
      {
        featureId: "permissions",
        text: "Can we do row-level permissions for contractors?",
      },
    ],
  },
  {
    id: "s2",
    date: "2026-11-21",
    durationMinutes: 11,
    persona: "IT admin · Mid-market",
    outcome: "trial",
    features: ["permissions", "sync"],
    frictionEvents: [],
    competitors: [],
    quotes: [
      {
        featureId: "permissions",
        text: "We need SSO before we roll this out.",
      },
    ],
  },
  {
    id: "s3",
    date: "2026-11-22",
    durationMinutes: 9,
    persona: "RevOps · Growth stage",
    outcome: "lost",
    features: ["automations"],
    frictionEvents: [
      { moment: "Confused by automation trigger UI", kgGap: false },
    ],
    competitors: [
      { name: "Monday", context: "Already automating in Monday" },
    ],
    quotes: [
      {
        featureId: "automations",
        text: "Does this replace our Monday automations?",
      },
    ],
  },
  {
    id: "s4",
    date: "2026-11-23",
    durationMinutes: 16,
    persona: "Founder · Early stage",
    outcome: "meeting",
    features: ["views", "bases"],
    frictionEvents: [],
    competitors: [],
    quotes: [
      { featureId: "views", text: "How many views can one base hold?" },
    ],
  },
];
