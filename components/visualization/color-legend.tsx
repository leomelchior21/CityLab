import { LegendDefinition } from "@/types/citylab";

type ColorLegendProps = {
  legend: LegendDefinition | null;
};

export function ColorLegend({ legend }: ColorLegendProps) {
  if (!legend) {
    return null;
  }

  return (
    <div className="rounded-3xl border border-white/8 bg-white/[0.03] p-4">
      <div className="space-y-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/42">
          {legend.label}
        </p>
        <p className="text-sm text-white/74">{legend.description}</p>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full w-full"
            style={{
              background: `linear-gradient(90deg, ${legend.stops
                .map((stop, index) => `${stop.color} ${(index / Math.max(legend.stops.length - 1, 1)) * 100}%`)
                .join(", ")})`,
            }}
          />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-white/56">
        {legend.stops.map((stop) => (
          <span key={stop.value}>{stop.value}</span>
        ))}
      </div>
    </div>
  );
}
