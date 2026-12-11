export const SAMPLE_PROMPTS = [
  {
    id: "full-session",
    label: "Full session",
    text: `Prospect (Security lead, mid-market SaaS): Before we talk pricing — can Atlas do row-level permissions for contractors? Agencies should only see their own client bases.

Karumi agent: I can walk you through workspace roles and sharing…

Prospect: That’s not the same. In Notion we fake it with page permissions and it’s messy. We need real row-level access, plus SCIM from Okta so groups sync when people join or leave.

Prospect: What happens when someone leaves and their Okta group changes — does access revoke immediately?

Karumi agent: For SCIM provisioning… I’d need to confirm the exact behavior in the current Knowledge Graph.

Prospect: That’s a trial blocker if SCIM isn’t solid. Separately — can automations fire when a linked record changes? We’re drowning in Monday automations today and want to replace them.

Karumi agent: Automations support several triggers; linked-record coverage depends on the setup…

Prospect: You’re hedging again. Also, how reliable is two-way sync with our warehouse if two edits hit the same row?

Prospect: And for go-to-market — does Salesforce sync keep opportunity fields fresh for our AEs after the demo?

Prospect: If permissions + SCIM land cleanly we’ll start a trial this week. If not, we stay on Notion and Monday.`,
  },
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
