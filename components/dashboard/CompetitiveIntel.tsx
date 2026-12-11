type CompetitorRow = {
  name: string;
  count: number;
  contexts: string[];
};

export function CompetitiveIntel({ rows }: { rows: CompetitorRow[] }) {
  return (
    <section className="rounded-[8px] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4">
      <h2
        className="text-xl text-[var(--color-primary)]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Competitive intel
      </h2>
      <p className="mt-1 text-sm text-[var(--color-neutral)]">
        Spontaneous mentions during demos
      </p>
      <ul className="mt-4 space-y-3">
        {rows.slice(0, 5).map((row) => (
          <li
            key={row.name}
            className="border-b border-[var(--color-hairline)] pb-3 last:border-0"
          >
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-semibold text-[var(--color-body)]">{row.name}</p>
              <span className="text-xs text-[var(--color-faint)]">
                {row.count} mentions
              </span>
            </div>
            {row.contexts[0] && (
              <p className="mt-1 text-sm text-[var(--color-faint)]">
                {row.contexts[0]}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
