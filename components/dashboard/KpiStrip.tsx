type KpiStripProps = {
  demos: number;
  uniqueSignals: number;
  frictionAlerts: number;
  trialRate: number;
};

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[8px] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-[var(--color-neutral)]">
        {label}
      </p>
      <p
        className="mt-1 text-2xl text-[var(--color-primary)]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {value}
      </p>
    </div>
  );
}

export function KpiStrip(props: KpiStripProps) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Kpi label="Demos" value={String(props.demos)} />
      <Kpi label="Unique signals" value={String(props.uniqueSignals)} />
      <Kpi label="Friction alerts" value={String(props.frictionAlerts)} />
      <Kpi
        label="Trial rate"
        value={`${Math.round(props.trialRate * 100)}%`}
      />
    </div>
  );
}
