import { SAMPLE_PROMPTS } from "@/data/samples";

type SamplePromptsProps = {
  onSelect: (text: string) => void;
};

export function SamplePrompts({ onSelect }: SamplePromptsProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {SAMPLE_PROMPTS.map((sample) => (
        <button
          key={sample.id}
          type="button"
          onClick={() => onSelect(sample.text)}
          className="rounded-full border border-[var(--color-hairline)] bg-white/80 px-3 py-1.5 text-center text-xs font-medium text-[var(--color-body)] transition-colors hover:border-[#f6cdb8] hover:bg-[#fff1e8] hover:text-[var(--color-accent)]"
        >
          {sample.label}
        </button>
      ))}
    </div>
  );
}
