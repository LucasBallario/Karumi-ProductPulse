"use client";

import { useState } from "react";

type FeatureRow = {
  id: string;
  label: string;
  count: number;
  quotes: string[];
};

export function FeatureSignal({ rows }: { rows: FeatureRow[] }) {
  const [openId, setOpenId] = useState<string | null>(rows[0]?.id ?? null);
  const max = rows[0]?.count ?? 1;

  return (
    <section className="rounded-[8px] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4 md:p-5">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2
          className="text-2xl text-[var(--color-primary)]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Feature Signal
        </h2>
        <p className="text-sm text-[var(--color-neutral)]">Demand by module</p>
      </div>
      <ul className="space-y-3">
        {rows.map((row) => {
          const open = openId === row.id;
          return (
            <li key={row.id}>
              <button
                type="button"
                onClick={() => setOpenId(open ? null : row.id)}
                className="w-full text-left"
              >
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-semibold text-[var(--color-body)]">
                    {row.label}
                  </span>
                  <span className="text-[var(--color-faint)]">{row.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--color-surface)]">
                  <div
                    className="h-full rounded-full bg-[var(--color-accent)]"
                    style={{ width: `${(row.count / max) * 100}%` }}
                  />
                </div>
              </button>
              {open && row.quotes.length > 0 && (
                <ul className="mt-2 space-y-2 border-l-2 border-[var(--color-accent)] pl-3">
                  {row.quotes.slice(0, 4).map((quote, index) => (
                    <li
                      key={`${row.id}-${index}`}
                      className="text-sm italic text-[var(--color-faint)]"
                    >
                      “{quote}”
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
