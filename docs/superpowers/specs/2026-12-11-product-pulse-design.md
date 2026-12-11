# Product Pulse — Design Spec

**Date:** 2026-12-11  
**Repo:** https://github.com/LucasBallario/Karumi-ProductPulse  
**Status:** Approved for implementation planning  
**Audience:** Portfolio / application prototype for Karumi founders

## Problem

Every Karumi demo produces unstructured signal: prospects explore without filters, ask for what they need, interrupt when something does not land, and reveal real pain. Today that knowledge lands as individual CRM transcripts (Salesforce / HubSpot). Useful for one AE following one lead — useless as an aggregate answer to: *what is the market asking for, and where is the product experience failing?*

## Solution

**Product Pulse** is the counterpart to product knowledge (Product Brain): everything real users ask, request, and challenge during live demos — turned into clear signals for Product, Marketing, and Sales.

This prototype is a **single-page demo app**: a credible preloaded analytics dashboard for a fictional Karumi customer, plus a live classifier that turns a pasted transcript into actionable output.

## Goals

- **Primary:** Product wow in ~2–3 minutes + a clear “aha” in the live simulator.
- **Secondary:** Real LLM classification (not only scripted UI) to show technical depth.
- **Success:** Founders open one URL, understand the wedge immediately, and see how Pulse would sit on top of Karumi’s existing demo → CRM data flow.

## Non-goals (explicit)

- Auth / multi-tenant workspaces
- Real Karumi or CRM integrations
- Re-batching / rewriting the historical corpus via LLM
- Mobile native apps, PDF export, alerting pipelines
- Teaching founders Karumi’s own product via a meta “Karumi-analyzing-Karumi” dataset

## Fictional customer: Atlas

**Atlas** is a collaborative database SaaS (Airtable-like), not a real brand.

Example taxonomy modules:

- Bases, Views, Interfaces, Automations, Permissions, Integrations, Forms, Sync

Plus cross-cutting tags: `friction`, `competitor`, `missing_feature`.

Competitors that may appear in mock data / classifications: Notion, Monday, Coda, Smartsheet, etc.

## Approach

**Single-page demo app (chosen)** over a full ingest pipeline or a narrated mock-only prototype.

| Layer | Choice |
| --- | --- |
| App | Next.js (App Router) + TypeScript + Tailwind |
| Visual | Karumi tokens from root `DESIGN.md` (Tiempos Headline, Inter, coral/orange accents, surface `#FBF9F5`) |
| Dashboard data | Static JSON (~100 sessions) + derived aggregates |
| Live Pulse | `POST /api/pulse` → LLM → strict JSON |
| Auth | None |
| Deploy | Single Vercel (or equivalent) URL |
| Locale | English UI and dataset copy |

## Information architecture / UI

**Layout:** Split view — dashboard left, **Live Pulse always visible** on the right. On small screens, stack vertically (dashboard above, Live Pulse below).

**Chrome:** Header `Product Pulse · Atlas`, period hint (e.g. “Last 30 days · 96 demos”). No login.

### Left — Dashboard

1. **KPI strip** — demos, unique signals, friction alerts, trial rate (mock CRM).
2. **Hero — Feature Signal** — ranked modules/use cases with volume + trend; click/expand reveals grouped verbatim quotes.
3. **Secondary row** — Friction Map (confusion moments / Knowledge Graph gaps) + Competitive intel (mentions + short “why”).
4. **Conversion strip** — themes/journeys vs lead outcomes (`trial` | `meeting` | `lost` | `nurture`) with relative lift.

### Right — Live Pulse

- Textarea + Analyze
- Optional sample prompts for a fast demo
- After analyze: **feature tags**, **friction flag**, **competitor hits**, and **one actionable recommendation** (not a turn-by-turn timeline; not fake dashboard counter bumps)

Live Pulse results are **session-local**. They do not rewrite historical dashboard aggregates (keeps the demo stable). Production pitch line: the same classifier would run in batch over all sessions.

## Capabilities in MVP

All four:

1. **Feature Signal** — demand / missing-feature ranking from demo questions
2. **Friction Map** — confusion, repeats, weak agent / KG answers
3. **Competitive intel** — spontaneous competitor mentions
4. **Conversion correlation** — topics × mock CRM outcomes

## Data model

### Taxonomy

Fixed in code: Atlas module ids/labels used by both the static dataset and the LLM system prompt.

### Static dataset (`sessions` + aggregates)

Each session includes at least:

- `id`, `date`, `durationMinutes`
- `persona` (light B2B role/company flavor)
- `outcome`: `trial` | `meeting` | `lost` | `nurture`
- `features[]` (taxonomy ids)
- `frictionEvents[]` (moment summary, optional `kgGap`)
- `competitors[]` (name + short context)
- `quotes[]` (1–2 short verbatim-style snippets)

~100 realistic sessions. Aggregates may be precomputed or derived at load for:

- Feature ranking + trends
- Friction alerts
- Competitor tallies
- Conversion lift by theme/journey

### Live Pulse API

`POST /api/pulse`

**Request:**

```json
{ "text": "string" }
```

**Response (strict JSON):**

```json
{
  "features": [{ "id": "permissions", "label": "Permissions", "confidence": 0.86 }],
  "friction": { "detected": true, "moment": "...", "kgGap": true },
  "competitors": [{ "name": "Notion", "context": "..." }],
  "recommendation": {
    "title": "...",
    "rationale": "...",
    "owner": "Product"
  }
}
```

- Server-side LLM call with system prompt + Atlas taxonomy
- Validate/parse JSON (e.g. zod); one repair retry on invalid JSON; then partial/fallback response
- API key only on server (`OPENAI_API_KEY` or equivalent provider env)
- Truncate long input (e.g. 8k chars)
- Soft per-IP rate limit for the public demo link
- Client: reject empty / very short text (~20 chars) before calling the API
- Missing key / timeout / 429: clear UI error; dashboard remains usable; optional fixture path for samples if desired

## Error handling summary

| Case | Behavior |
| --- | --- |
| Empty / too-short input | Client validation; no API call |
| Missing API key | Friendly error; dashboard intact |
| Timeout / 429 | Friendly error; retry possible |
| Invalid LLM JSON | One repair attempt → partial fallback |
| Oversized paste | Truncate server-side before LLM |
| Abuse of public URL | Soft rate limit |

## Testing

- **Unit:** aggregate helpers (feature ranking, conversion lift) against fixtures
- **Contract:** `/api/pulse` response schema validation
- **Manual:** 2-minute demo checklist — open → scan Feature Signal hero → paste sample → read recommendation

## Pitch framing (for the founders email)

- Pulse sits on data Karumi already creates (demos → transcripts → CRM).
- Wedge: aggregate product intelligence, not another per-lead summary.
- Prototype proves UI narrative + classifier; production would batch-classify the full session corpus and connect to real CRM outcomes.

## Implementation constraints (repo hygiene)

- Remote: `https://github.com/LucasBallario/Karumi-ProductPulse`
- Prefer **many small commits** with clear intent
- Commits must attribute **only Lucas Ballario** — do **not** add `Co-authored-by: Cursor` (or similar) trailers

## Open decisions deferred to implementation plan

- Exact LLM provider/model default
- Precise chart/component library (keep lean; prefer custom with design tokens)
- Exact session count and quote tone pass during dataset authoring
