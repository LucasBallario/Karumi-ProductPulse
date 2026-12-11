import Image from "next/image";

type AppHeaderProps = {
  demos: number;
};

export function AppHeader({ demos }: AppHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--color-hairline)] pb-5">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <Image
            src="/logo-karumi.svg"
            alt="Karumi"
            width={107}
            height={20}
            priority
            className="h-5 w-auto"
          />
          <span className="accent-pill">Unofficial demo</span>
          <p className="text-xs text-[var(--color-neutral)]">
            Not affiliated with Karumi — built as an application showcase
          </p>
        </div>
        <h1
          className="mt-3 text-3xl text-[var(--color-primary)] md:text-4xl"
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
