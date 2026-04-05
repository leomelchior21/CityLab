import { cn } from "@/lib/utils";

type Option<T extends string> = {
  label: string;
  value: T;
};

type SegmentedControlProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  compact?: boolean;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
  compact = false,
}: SegmentedControlProps<T>) {
  return (
    <div
      className={cn(
        "grid rounded-full border border-white/10 bg-black/24 p-1",
        compact ? "gap-1" : "gap-1.5",
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-full px-3 text-center transition duration-200",
              compact ? "h-8 text-[11px]" : "h-9 text-xs",
              active
                ? "bg-white/12 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                : "text-white/50 hover:text-white/84",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
