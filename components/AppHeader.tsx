type AppHeaderProps = {
  demos: number;
};

export function AppHeader({ demos }: AppHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--color-hairline)] pb-5">
      <div>
        <div className="flex items-center gap-2">
          <span className="accent-pill">Prototype</span>
          <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-neutral)]">
            Karumi add-on
          </p>
        </div>
        <h1
          className="mt-2 text-3xl text-[var(--color-primary)] md:text-4xl"
          style={{ fontFamily: "var(--font-display)", textWrap: "balance" }}
        >
          Product Pulse{" "}
          <span className="text-[var(--color-accent-hot)]">· Atlas</span>
        </h1>
      </div>
      <p className="text-sm text-[var(--color-faint)]">
        Last 30 days · {demos} demos
      </p>
    </header>
  );
}
