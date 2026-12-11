import { SAMPLE_PROMPTS } from "@/data/samples";

type SamplePromptsProps = {
  onSelect: (text: string) => void;
};

export function SamplePrompts({ onSelect }: SamplePromptsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {SAMPLE_PROMPTS.map((sample) => (
        <button
          key={sample.id}
          type="button"
          onClick={() => onSelect(sample.text)}
          className="rounded-[6px] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--color-body)] hover:border-[var(--color-accent)]"
        >
          {sample.label}
        </button>
      ))}
    </div>
  );
}
