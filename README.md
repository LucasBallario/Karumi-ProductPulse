# Product Pulse

Unofficial demo. Not affiliated with Karumi.

I built this after looking at [karumi.ai](https://karumi.ai/). Their agents already capture a ton of signal in every live demo: what people ask, where they get stuck, which competitors come up. That signal lands in the CRM lead by lead. Fine for sales follow-up. Bad if you want the product view: what is the market asking for, across all demos?

Product Pulse is that missing layer. Left side is an aggregated dashboard (fake Atlas-style SaaS customer, ~96 demo sessions). Right side is Live Pulse: paste a transcript, get features / friction / competitors / one recommendation. Analyze also bumps the dashboard for the current browser session so founders can feel the loop.

## Run it

```bash
npm install
cp .env.example .env.local
```

Put your `OPENAI_API_KEY` in `.env.local`, then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without a key the dashboard still works; Analyze just tells you the key is missing.

```bash
npm test
```

## How I'd demo it

Open the page. Skim Feature Signal. Hit **Full session** on the right, Analyze, watch the left side move. That's the pitch.

## Stack

Next.js, TypeScript, Tailwind, Vitest, OpenAI (`gpt-4o-mini`). Spec and plan live under `docs/superpowers/`.

Built by Lucas Ballario.
