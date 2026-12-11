type FrictionRow = {
  moment: string;
  kgGap: boolean;
  count: number;
};

export function FrictionMap({ rows }: { rows: FrictionRow[] }) {
  return (
    <section className="rounded-[8px] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4">
      <h2
        className="text-xl text-[var(--color-primary)]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Friction Map
      </h2>
      <p className="mt-1 text-sm text-[var(--color-neutral)]">
        Confusion moments and Knowledge Graph gaps
      </p>
      <ul className="mt-4 space-y-3">
        {rows.slice(0, 5).map((row) => (
          <li
            key={`${row.moment}-${row.kgGap}`}
            className="border-b border-[var(--color-hairline)] pb-3 last:border-0"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm text-[var(--color-body)]">{row.moment}</p>
              <span className="shrink-0 text-xs text-[var(--color-faint)]">
                ×{row.count}
              </span>
            </div>
            {row.kgGap && (
              <span className="mt-2 inline-block rounded-[4px] bg-[var(--color-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--color-accent-hot)]">
                KG gap
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
