import { ChangeEvent } from "react";

type RangeFieldProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
};

export function RangeField({
  label,
  value,
  min,
  max,
  step = 0.01,
  unit,
  onChange,
}: RangeFieldProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <label className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/42">
          {label}
        </span>
        <span className="rounded-full border border-white/10 bg-white/6 px-2.5 py-1 text-[11px] text-white/84">
          {value.toFixed(step < 1 ? 2 : 0)}
          {unit ? ` ${unit}` : ""}
        </span>
      </div>
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/10" />
        <div
          className="absolute left-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-cyan-300 via-sky-200 to-white"
          style={{ width: `${percentage}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            onChange(Number(event.target.value))
          }
          className="absolute inset-0 w-full appearance-none bg-transparent accent-cyan-200"
        />
      </div>
    </label>
  );
}
