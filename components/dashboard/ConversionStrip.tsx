type ConversionRow = {
  id: string;
  label: string;
  trialRate: number;
  liftVsBaseline: number;
};

export function ConversionStrip({ rows }: { rows: ConversionRow[] }) {
  const top = rows[0];

  return (
    <section className="rounded-[8px] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          className="text-xl text-[var(--color-primary)]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Conversion correlation
        </h2>
        {top && (
          <p className="text-sm text-[var(--color-faint)]">
            Top converter: <strong>{top.label}</strong> (
            {top.liftVsBaseline.toFixed(1)}× vs baseline)
          </p>
        )}
      </div>
      <ul className="space-y-2">
        {rows.slice(0, 6).map((row) => (
          <li
            key={row.id}
            className="grid grid-cols-[1fr_auto_auto] items-center gap-3 text-sm"
          >
            <span className="font-medium text-[var(--color-body)]">
              {row.label}
            </span>
            <span className="text-[var(--color-faint)]">
              {Math.round(row.trialRate * 100)}% trial
            </span>
            <span className="min-w-[4.5rem] text-right font-semibold text-[var(--color-accent)]">
              {row.liftVsBaseline.toFixed(1)}×
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
