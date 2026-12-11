export const SAMPLE_PROMPTS = [
  {
    id: "permissions",
    label: "Permissions / SSO",
    text: "Prospect: Can we do row-level permissions for contractors, and is SCIM available for Okta group sync? Agent: I can show workspace roles… Prospect: We already compared this to Notion permissions and need a clearer answer before trial.",
  },
  {
    id: "automations",
    label: "Automations vs Monday",
    text: "Prospect: Does Atlas replace our Monday automations when a linked record changes? We keep getting stuck on which trigger to pick. Agent hedges on exact trigger coverage.",
  },
  {
    id: "sync",
    label: "Sync friction",
    text: "Prospect: What happens if warehouse sync conflicts on the same row? They ask twice. Agent cannot give a firm conflict-resolution answer from the knowledge graph.",
  },
] as const;
