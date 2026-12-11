"use client";

import { useState } from "react";
import { SamplePrompts } from "@/components/live-pulse/SamplePrompts";
import type { PulseResponse } from "@/lib/pulse/schema";

export function LivePulsePanel() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PulseResponse | null>(null);

  async function analyze() {
    const trimmed = text.trim();
    if (trimmed.length < 20) {
      setError("Paste at least 20 characters of transcript.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/pulse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      const data = (await response.json()) as PulseResponse & { error?: string };
      if (!response.ok) {
        setResult(null);
        setError(data.error || "Something went wrong.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error. Try again.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-[8px] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4 md:p-5">
      <h2
        className="text-2xl text-[var(--color-primary)]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Live Pulse
      </h2>
      <p className="mt-1 text-sm text-[var(--color-neutral)]">
        Paste a demo transcript. Classification stays local — it does not rewrite
        the dashboard history.
      </p>

      <div className="mt-4">
        <SamplePrompts
          onSelect={(sample) => {
            setText(sample);
            setError(null);
          }}
        />
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        placeholder="Paste a demo transcript or question…"
        className="mt-3 w-full resize-y rounded-[8px] border border-[var(--color-hairline)] bg-[var(--color-surface)] p-3 text-sm text-[var(--color-body)] outline-none focus:border-[var(--color-accent)]"
      />

      <button
        type="button"
        onClick={analyze}
        disabled={loading}
        className="mt-3 rounded-[6px] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {loading ? "Analyzing…" : "Analyze"}
      </button>

      {error && (
        <p className="mt-3 text-sm text-[var(--color-accent)]" role="alert">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-5 space-y-4 border-t border-[var(--color-hairline)] pt-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-[var(--color-neutral)]">
              Features
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {result.features.length === 0 && (
                <span className="text-sm text-[var(--color-faint)]">None</span>
              )}
              {result.features.map((f) => (
                <span
                  key={f.id}
                  className="rounded-full border border-[var(--color-hairline)] px-3 py-1 text-xs font-medium"
                >
                  {f.label} · {Math.round(f.confidence * 100)}%
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-[var(--color-neutral)]">
              Friction
            </p>
            <p className="mt-1 text-sm text-[var(--color-body)]">
              {result.friction.detected
                ? result.friction.moment || "Friction detected"
                : "No clear friction detected"}
              {result.friction.kgGap ? " · KG gap" : ""}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-[var(--color-neutral)]">
              Competitors
            </p>
            {result.competitors.length === 0 ? (
              <p className="mt-1 text-sm text-[var(--color-faint)]">None mentioned</p>
            ) : (
              <ul className="mt-1 space-y-1">
                {result.competitors.map((c) => (
                  <li key={`${c.name}-${c.context}`} className="text-sm">
                    <strong>{c.name}</strong> — {c.context}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-[8px] bg-[var(--color-surface)] p-3">
            <p className="text-xs uppercase tracking-wide text-[var(--color-neutral)]">
              Recommendation · {result.recommendation.owner}
            </p>
            <p
              className="mt-1 text-lg text-[var(--color-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {result.recommendation.title}
            </p>
            <p className="mt-1 text-sm text-[var(--color-faint)]">
              {result.recommendation.rationale}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
