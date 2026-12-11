"use client";

import { useEffect, useState } from "react";
import { SamplePrompts } from "@/components/live-pulse/SamplePrompts";
import type { PulseResponse } from "@/lib/pulse/schema";

type LivePulsePanelProps = {
  onResultChange?: (hasResult: boolean) => void;
};

export function LivePulsePanel({ onResultChange }: LivePulsePanelProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PulseResponse | null>(null);

  useEffect(() => {
    onResultChange?.(result !== null);
  }, [result, onResultChange]);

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
    <section className="panel p-4 md:p-5">
      <div className="flex items-center gap-2">
        <span className="live-dot" aria-hidden />
        <h2
          className="text-2xl text-[var(--color-primary)]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Live Pulse
        </h2>
      </div>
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
        className="mt-3 w-full resize-y rounded-[8px] border border-[var(--color-hairline)] bg-[var(--color-surface)] p-3 text-sm text-[var(--color-body)] outline-none transition-colors focus:border-[var(--color-accent)] focus:bg-white"
      />

      <button
        type="button"
        onClick={analyze}
        disabled={loading}
        className="karumi-cta mt-3"
      >
        <span className="karumi-cta__shimmer" aria-hidden />
        <span className="karumi-cta__label">
          {loading ? "Analyzing…" : "Analyze"}
        </span>
      </button>

      {error && (
        <p className="mt-3 text-sm text-[var(--color-accent)]" role="alert">
          {error}
        </p>
      )}

      {result && (
        <div
          key={result.recommendation.title + result.features.map((f) => f.id).join()}
          className="stagger mt-5 space-y-4 border-t border-[var(--color-hairline)] pt-4"
        >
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
                  className="rounded-full border border-[#f6cdb8] bg-[#fff1e8] px-3 py-1 text-xs font-medium text-[var(--color-accent)]"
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

          <div className="rounded-[8px] border border-[#f6cdb8] bg-[linear-gradient(160deg,#fff7f0_0%,#ffe8da_100%)] p-3">
            <p className="text-xs uppercase tracking-wide text-[var(--color-accent-hot)]">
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
