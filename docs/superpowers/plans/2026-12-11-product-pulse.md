# Product Pulse Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a single Next.js URL that shows Atlas demo intelligence (Feature Signal, Friction, Competitive, Conversion) plus a Live Pulse LLM classifier for Karumi founders.

**Architecture:** Static session corpus + pure aggregate helpers power the left dashboard; a server `POST /api/pulse` classifies pasted transcripts with OpenAI (`gpt-4o-mini`) into a zod-validated JSON contract shown in a persistent right-hand Live Pulse panel. Live results never mutate historical aggregates.

**Tech Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4 (or v3 if scaffold defaults), Vitest, zod, OpenAI Node SDK, Vercel deploy.

## Global Constraints

- Locale: **English** UI and dataset copy only
- Fictional customer: **Atlas** (Airtable-like); never use real brand names as the product under demo
- Visual system: map colors/type from root `DESIGN.md` (primary `#2C2724`, surface `#FBF9F5`, accent `#DB4F51` / `#FE5A00`, fonts Tiempos Headline + Inter)
- No auth; no real CRM/Karumi integrations; no rewriting dashboard history from Live Pulse
- Charts: **CSS/HTML only** — no chart library
- LLM default: **OpenAI** `gpt-4o-mini` via `OPENAI_API_KEY`
- Session corpus target: **96** demos in the last-30-days framing
- Remote: `https://github.com/LucasBallario/Karumi-ProductPulse`
- **Many small commits**; each task ends with its own commit
- **Author attribution:** commits must show only `Lucas Ballario <lucballario@gmail.com>`. Never leave `Co-authored-by: Cursor` (or similar) in the message. Cursor’s `git commit` wrapper may inject that trailer — always use the **Clean commit** procedure below instead of plain `git commit`
- Do not commit `.env`, API keys, or `.superpowers/`

### Clean commit procedure (use at every Commit step)

```bash
# After `git add` of the intended paths:
TREE=$(git write-tree)
PARENT=$(git rev-parse HEAD)
NEW=$(git commit-tree "$TREE" -p "$PARENT" -m "$(cat <<'EOF'
<commit subject>

<body if needed>
EOF
)")
git reset --hard "$NEW"
git log -1 --format='%B' | grep -i 'co-authored' && echo 'FAIL: strip co-author' && exit 1 || true
```

---

## File map

| Path | Responsibility |
| --- | --- |
| `app/layout.tsx` | Root layout, fonts, metadata |
| `app/page.tsx` | Split shell: dashboard + Live Pulse |
| `app/globals.css` | Design tokens + base styles |
| `app/api/pulse/route.ts` | Live Pulse HTTP handler |
| `components/AppHeader.tsx` | Title + period hint |
| `components/dashboard/KpiStrip.tsx` | Top KPIs |
| `components/dashboard/FeatureSignal.tsx` | Hero ranking + quote expand |
| `components/dashboard/FrictionMap.tsx` | Friction / KG gaps |
| `components/dashboard/CompetitiveIntel.tsx` | Competitor mentions |
| `components/dashboard/ConversionStrip.tsx` | Theme × outcome lift |
| `components/live-pulse/LivePulsePanel.tsx` | Paste, analyze, results, errors |
| `components/live-pulse/SamplePrompts.tsx` | One-click demo inputs |
| `lib/taxonomy.ts` | Atlas module ids/labels |
| `lib/types.ts` | Shared domain types |
| `lib/aggregates.ts` | Ranking, friction, competitive, conversion lift |
| `lib/pulse/schema.ts` | zod request/response schemas |
| `lib/pulse/classify.ts` | LLM call, repair, truncate, fallback |
| `lib/pulse/rate-limit.ts` | In-memory per-IP soft limit |
| `lib/pulse/system-prompt.ts` | Classifier system prompt |
| `data/sessions.json` | ~96 Atlas demo sessions |
| `data/samples.ts` | Sample transcript snippets for Live Pulse |
| `scripts/generate-sessions.ts` | Deterministic generator for `sessions.json` |
| `tests/aggregates.test.ts` | Aggregate unit tests |
| `tests/pulse-schema.test.ts` | Schema / contract tests |
| `tests/fixtures/mini-sessions.ts` | Tiny fixture corpus for tests |
| `.env.example` | `OPENAI_API_KEY=` |
| `README.md` | Run, env, demo checklist |
| `DESIGN.md` | Existing Karumi design reference (keep) |
| `.gitignore` | node_modules, .env, .superpowers, next |

---

### Task 1: Scaffold Next.js app + design tokens

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `.gitignore`, `.env.example`
- Keep: `DESIGN.md`, `docs/superpowers/**`
- Test: manual `npm run dev` smoke

**Interfaces:**
- Produces: runnable Next app on `/` with token CSS variables

- [ ] **Step 1: Scaffold the app in the repo root**

Run from `/Users/lucasballario/Desktop/Projects/Karumi-PP`:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*" --turbopack --yes
```

If create-next-app refuses non-empty dir, scaffold into a temp folder and move app files into the repo root without deleting `DESIGN.md` or `docs/`.

- [ ] **Step 2: Ensure `.gitignore` includes**

```
node_modules
.next
.env
.env.local
.superpowers
.DS_Store
coverage
```

- [ ] **Step 3: Add Vitest**

```bash
npm install -D vitest @vitest/coverage-v8
```

`vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
});
```

Add to `package.json` scripts: `"test": "vitest run"`, `"test:watch": "vitest"`.

- [ ] **Step 4: Wire design tokens in `app/globals.css`**

```css
@import "tailwindcss";

:root {
  --color-primary: #2c2724;
  --color-canvas: #ffffff;
  --color-surface: #fbf9f5;
  --color-ink: #000000;
  --color-body: #0c0a09;
  --color-muted: #1c1917;
  --color-faint: #44403c;
  --color-hairline: #ebebeb;
  --color-accent: #db4f51;
  --color-accent-hot: #fe5a00;
  --color-neutral: #7f7474;
  --font-display: "Tiempos Headline", "Times New Roman", serif;
  --font-body: Inter, ui-sans-serif, system-ui, sans-serif;
}

body {
  background: var(--color-canvas);
  color: var(--color-body);
  font-family: var(--font-body);
}
```

Load Inter via `next/font/google` in `app/layout.tsx`. For Tiempos, use a CSS fallback stack (licensed font may be unavailable); document in README that display font falls back to Times New Roman locally.

- [ ] **Step 5: Replace `app/page.tsx` with a placeholder shell**

```tsx
export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--color-surface)] p-8">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--color-primary)]">
        Product Pulse · Atlas
      </h1>
      <p className="mt-2 text-[var(--color-faint)]">Scaffold ready</p>
    </main>
  );
}
```

- [ ] **Step 6: Smoke-check**

Run: `npm run dev`  
Expected: page loads with Product Pulse heading.

- [ ] **Step 7: Clean commit**

Stage scaffold + configs (not `.env`). Message:

```
Scaffold Next.js app with Karumi design tokens.
```

---

### Task 2: Domain types + Atlas taxonomy

**Files:**
- Create: `lib/taxonomy.ts`, `lib/types.ts`
- Test: `tests/taxonomy.test.ts`

**Interfaces:**
- Produces:
  - `ATLAS_FEATURES: readonly { id: FeatureId; label: string }[]`
  - `type FeatureId = "bases" | "views" | "interfaces" | "automations" | "permissions" | "integrations" | "forms" | "sync"`
  - `type Outcome = "trial" | "meeting" | "lost" | "nurture"`
  - `type DemoSession` with fields from the spec
  - `getFeatureLabel(id: FeatureId): string`

- [ ] **Step 1: Write failing taxonomy test**

`tests/taxonomy.test.ts`:

```ts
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
```

- [ ] **Step 2: Run test — expect FAIL**

Run: `npm test -- tests/taxonomy.test.ts`  
Expected: FAIL (module not found)

- [ ] **Step 3: Implement `lib/taxonomy.ts` and `lib/types.ts`**

```ts
// lib/taxonomy.ts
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
```

```ts
// lib/types.ts
import type { FeatureId } from "./taxonomy";

export type Outcome = "trial" | "meeting" | "lost" | "nurture";

export type FrictionEvent = {
  moment: string;
  kgGap: boolean;
};

export type CompetitorMention = {
  name: string;
  context: string;
};

export type DemoSession = {
  id: string;
  date: string; // ISO date
  durationMinutes: number;
  persona: string;
  outcome: Outcome;
  features: FeatureId[];
  frictionEvents: FrictionEvent[];
  competitors: CompetitorMention[];
  quotes: { featureId: FeatureId; text: string }[];
};
```

- [ ] **Step 4: Run test — expect PASS**

Run: `npm test -- tests/taxonomy.test.ts`  
Expected: PASS

- [ ] **Step 5: Clean commit**

```
Add Atlas taxonomy and demo session types.
```

---

### Task 3: Aggregate helpers (TDD)

**Files:**
- Create: `lib/aggregates.ts`, `tests/fixtures/mini-sessions.ts`, `tests/aggregates.test.ts`

**Interfaces:**
- Consumes: `DemoSession`, `FeatureId`, `getFeatureLabel`
- Produces:
  - `computeKpis(sessions: DemoSession[]): { demos: number; uniqueSignals: number; frictionAlerts: number; trialRate: number }`
  - `rankFeatures(sessions: DemoSession[]): { id: FeatureId; label: string; count: number; quotes: string[] }[]`
  - `summarizeFriction(sessions: DemoSession[]): { moment: string; kgGap: boolean; count: number }[]`
  - `summarizeCompetitors(sessions: DemoSession[]): { name: string; count: number; contexts: string[] }[]`
  - `conversionByFeature(sessions: DemoSession[]): { id: FeatureId; label: string; trialRate: number; liftVsBaseline: number }[]`
  - Baseline trial rate = overall `trial` / demos; lift = feature trial rate / baseline (1.0 = parity)

- [ ] **Step 1: Add mini fixture**

`tests/fixtures/mini-sessions.ts` — 4 sessions covering permissions/automations, friction, Notion mention, mixed outcomes (exact objects inline in the file).

- [ ] **Step 2: Write failing aggregate tests**

Cover: KPI counts, feature ranking order, friction grouping, competitor tally, conversion lift > 1 for a winning feature.

- [ ] **Step 3: Run tests — expect FAIL**

Run: `npm test -- tests/aggregates.test.ts`  
Expected: FAIL (aggregates missing)

- [ ] **Step 4: Implement `lib/aggregates.ts`** to satisfy tests (pure functions, no I/O).

- [ ] **Step 5: Run tests — expect PASS**

Run: `npm test -- tests/aggregates.test.ts`  
Expected: PASS

- [ ] **Step 6: Clean commit**

```
Add dashboard aggregate helpers with unit tests.
```

---

### Task 4: Generate Atlas session corpus

**Files:**
- Create: `scripts/generate-sessions.ts`, `data/sessions.json`
- Modify: `package.json` (script `generate:sessions`)

**Interfaces:**
- Produces: `data/sessions.json` with **exactly 96** `DemoSession` objects, deterministic seed, realistic English quotes, mixed outcomes, competitor names (Notion, Monday, Coda, Smartsheet), friction with/without `kgGap`

- [ ] **Step 1: Write generator script** using a fixed seed (mulberry32 or similar) so re-runs are stable. Distribute features unevenly (Permissions + Automations high demand). Ensure ≥1 quote for top features.

- [ ] **Step 2: Run generator**

```bash
npx tsx scripts/generate-sessions.ts
```

Expected: writes `data/sessions.json` with length 96.

- [ ] **Step 3: Sanity assert in a small test or script check**

```ts
import sessions from "@/data/sessions.json";
expect(sessions).toHaveLength(96);
```

Add `tests/sessions-corpus.test.ts` that imports JSON and checks length + every `features` id ∈ taxonomy.

- [ ] **Step 4: Run tests — expect PASS**

Run: `npm test -- tests/sessions-corpus.test.ts`

- [ ] **Step 5: Clean commit**

```
Add deterministic Atlas demo session corpus (96).
```

---

### Task 5: App shell + KPI strip + Feature Signal hero

**Files:**
- Create: `components/AppHeader.tsx`, `components/dashboard/KpiStrip.tsx`, `components/dashboard/FeatureSignal.tsx`
- Modify: `app/page.tsx`, `app/layout.tsx` (metadata title `Product Pulse · Atlas`)

**Interfaces:**
- Consumes: aggregates + `sessions.json`
- Produces: left column hero UI; FeatureSignal expands quotes on row click (client component)

- [ ] **Step 1: Implement `AppHeader`** showing `Product Pulse · Atlas` and `Last 30 days · {n} demos`.

- [ ] **Step 2: Implement `KpiStrip`** with four metrics from `computeKpis`.

- [ ] **Step 3: Implement `FeatureSignal`** ranked list with CSS bar widths (`count / max * 100%`), accent color, expandable quotes.

- [ ] **Step 4: Compose left column in `app/page.tsx`** (Live Pulse placeholder right). Use CSS grid: `lg:grid-cols-[1.4fr_1fr]`.

- [ ] **Step 5: Manual check**

Run: `npm run dev`  
Expected: KPIs + feature ranking visible; click row reveals quotes.

- [ ] **Step 6: Clean commit**

```
Build dashboard header, KPIs, and Feature Signal hero.
```

---

### Task 6: Friction Map + Competitive intel + Conversion strip

**Files:**
- Create: `components/dashboard/FrictionMap.tsx`, `components/dashboard/CompetitiveIntel.tsx`, `components/dashboard/ConversionStrip.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `summarizeFriction`, `summarizeCompetitors`, `conversionByFeature`

- [ ] **Step 1: Implement FrictionMap** — list top friction moments; badge when `kgGap`.

- [ ] **Step 2: Implement CompetitiveIntel** — name, count, one example context.

- [ ] **Step 3: Implement ConversionStrip** — horizontal rows with trial rate + lift (e.g. `1.8× vs baseline`); call out top converter.

- [ ] **Step 4: Place secondary row (Friction | Competitive) then Conversion below Feature Signal.**

- [ ] **Step 5: Manual check** — all four capabilities visible without scrolling past fold on a 1440px display if possible; conversion at least reachable in one scroll.

- [ ] **Step 6: Clean commit**

```
Add friction, competitive, and conversion dashboard modules.
```

---

### Task 7: Pulse zod schemas (contract tests)

**Files:**
- Create: `lib/pulse/schema.ts`, `tests/pulse-schema.test.ts`

**Interfaces:**
- Produces:
  - `pulseRequestSchema` — `{ text: string.min(20).max(8000) }`
  - `pulseResponseSchema` — matches spec JSON (`features`, `friction`, `competitors`, `recommendation`)
  - `type PulseResponse = z.infer<typeof pulseResponseSchema>`
  - `emptyPulseResponse(): PulseResponse` fallback helper

- [ ] **Step 1: Write failing schema tests** — valid payload parses; short text rejects; missing recommendation rejects.

- [ ] **Step 2: Run — expect FAIL**

- [ ] **Step 3: Implement schemas + `emptyPulseResponse`**

- [ ] **Step 4: Run — expect PASS**

- [ ] **Step 5: Clean commit**

```
Add Live Pulse request/response zod contracts.
```

---

### Task 8: Classifier + rate limit + API route

**Files:**
- Create: `lib/pulse/system-prompt.ts`, `lib/pulse/classify.ts`, `lib/pulse/rate-limit.ts`, `app/api/pulse/route.ts`
- Modify: `.env.example`
- Test: `tests/classify-fallback.test.ts` (no network — test truncate + JSON repair path with injected fake completer)

**Interfaces:**
- Consumes: taxonomy, `pulseResponseSchema`
- Produces:
  - `truncatePulseText(text: string, max = 8000): string`
  - `classifyTranscript(text: string): Promise<PulseResponse>`
  - `checkRateLimit(ip: string): { ok: boolean; retryAfterSec?: number }` — e.g. 10 req / 10 min / IP in memory
  - `POST /api/pulse` → 200 JSON | 400 | 429 | 503 (missing key) | 502 (model failure after fallback attempt)

- [ ] **Step 1: Implement system prompt** listing Atlas feature ids, instructing strict JSON only, owners in `Product | Marketing | Sales`.

- [ ] **Step 2: Implement `classify.ts`**

Behavior:
1. Truncate input
2. If `!process.env.OPENAI_API_KEY` throw `MissingApiKeyError`
3. Call OpenAI chat.completions with `response_format: { type: "json_object" }`, model `gpt-4o-mini`
4. Parse with zod; on failure, one repair call (“return valid JSON matching schema…”)
5. On second failure return `emptyPulseResponse()` with recommendation title explaining parse failure (still 200 from route if desired) OR let route map to partial — prefer returning best-effort object that passes schema

Injectability: export `classifyTranscript(text, complete?: Completer)` for tests.

- [ ] **Step 3: Write test with fake completer** returning invalid then valid JSON — expect one retry and valid result; test truncate length.

- [ ] **Step 4: Implement in-memory rate limiter**

- [ ] **Step 5: Implement `app/api/pulse/route.ts`**

```ts
// Pseudocode structure — implement fully
// read JSON body → pulseRequestSchema.safeParse
// rate limit via request headers x-forwarded-for / x-real-ip
// classifyTranscript
// map MissingApiKeyError → 503 { error: "…" }
```

- [ ] **Step 6: Run unit tests**

Run: `npm test`  
Expected: all PASS

- [ ] **Step 7: Clean commit**

```
Add Live Pulse classifier API with rate limiting.
```

---

### Task 9: Live Pulse panel UI + samples

**Files:**
- Create: `components/live-pulse/LivePulsePanel.tsx`, `components/live-pulse/SamplePrompts.tsx`, `data/samples.ts`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `POST /api/pulse`, `PulseResponse`
- Client validation: trim length &lt; 20 → show inline error, no fetch
- Renders: feature chips, friction block, competitors, single recommendation card
- Loading + error states; does not touch dashboard aggregates

- [ ] **Step 1: Add 3 English sample transcripts** in `data/samples.ts` (permissions/SSO, automations vs Notion, sync friction).

- [ ] **Step 2: Implement SamplePrompts** — buttons that fill the textarea.

- [ ] **Step 3: Implement LivePulsePanel** (client component) with Analyze button calling `/api/pulse`.

- [ ] **Step 4: Mount panel in right column of `app/page.tsx`.**

- [ ] **Step 5: Manual check without API key** — dashboard works; Analyze shows friendly 503/error.

- [ ] **Step 6: Manual check with API key in `.env.local`** — sample → tags + recommendation.

- [ ] **Step 7: Clean commit**

```
Wire Live Pulse panel with samples and API client.
```

---

### Task 10: Responsive polish + README + demo checklist

**Files:**
- Modify: dashboard/live-pulse components + `app/globals.css` as needed
- Create/Update: `README.md`
- Commit: `DESIGN.md` and `.gitignore` if not already tracked

**Interfaces:**
- Produces: mobile stack layout; documented runbook

- [ ] **Step 1: Ensure `lg:` split / default vertical stack**; tighten spacing; hairline borders using `--color-hairline`; surface panels `#FBF9F5`.

- [ ] **Step 2: Write `README.md`** covering: what Product Pulse is, `npm install`, `npm run dev`, `OPENAI_API_KEY`, `npm test`, 2-minute demo checklist (open → Feature Signal → sample → recommendation), link to design spec under `docs/superpowers/specs/`.

- [ ] **Step 3: Add `.env.example`** with `OPENAI_API_KEY=`

- [ ] **Step 4: Run full test suite**

Run: `npm test`  
Expected: PASS

- [ ] **Step 5: Clean commit**

```
Polish responsive layout and document the founder demo.
```

- [ ] **Step 6: Optional second commit if DESIGN.md still untracked**

```
Track Karumi DESIGN.md reference tokens.
```

---

### Task 11: Push to GitHub

**Files:** none (git remote only)

- [ ] **Step 1: Verify log has no Cursor co-authors**

```bash
git log --format='%B---' | grep -i 'co-authored' && exit 1 || echo clean
```

- [ ] **Step 2: Push**

```bash
git push -u origin main
```

If auth fails, stop and ask the user to authenticate (`gh auth login` or HTTPS credentials). Do not force-push.

- [ ] **Step 3: Confirm** `https://github.com/LucasBallario/Karumi-ProductPulse` shows commits authored by Lucas Ballario only.

---

## Spec coverage checklist (self-review)

| Spec requirement | Task |
| --- | --- |
| Split dashboard + Live Pulse | 5, 9 |
| Feature Signal hero | 5 |
| Friction Map | 6 |
| Competitive intel | 6 |
| Conversion correlation | 3, 6 |
| Atlas taxonomy + ~96 sessions | 2, 4 |
| LLM Live Pulse JSON contract | 7, 8, 9 |
| Errors / truncate / rate limit | 8, 9 |
| DESIGN.md tokens | 1, 10 |
| English only | Global + copy in 4–10 |
| Many small commits, no Cursor co-author | Global clean-commit + every task |
| Unit + contract tests | 2, 3, 4, 7, 8 |
| Non-goals respected | Global / no tasks for auth/CRM sync |

**Deferred open decisions closed here:** OpenAI `gpt-4o-mini`; no chart library; 96 sessions via seeded generator.

---

## Execution handoff

Plan complete and saved to `docs/superpowers/plans/2026-12-11-product-pulse.md`. Two execution options:

**1. Subagent-Driven (recommended)** — dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** — execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?
