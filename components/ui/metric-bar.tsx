import { formatDelta } from "@/lib/utils";

type MetricBarProps = {
  label: string;
  value: number;
  delta?: number | null;
  tone?: "default" | "warning" | "positive";
};

export function MetricBar({
  label,
  value,
  delta = null,
  tone = "default",
}: MetricBarProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="text-white/68">{label}</span>
        <div className="flex items-center gap-2">
          {delta !== null ? (
            <span
              className={
                tone === "warning"
                  ? "text-amber-300"
                  : tone === "positive"
                    ? "text-emerald-300"
                    : "text-white/55"
              }
            >
              {formatDelta(delta)}
            </span>
          ) : null}
          <span className="font-medium text-white">{value}</span>
        </div>
      </div>
      <div className="h-2 rounded-full bg-white/8">
        <div
          className={`h-full rounded-full ${
            tone === "warning"
              ? "bg-gradient-to-r from-amber-300 to-red-400"
              : tone === "positive"
                ? "bg-gradient-to-r from-emerald-300 to-cyan-200"
                : "bg-gradient-to-r from-sky-400 to-cyan-200"
          }`}
          style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
        />
      </div>
    </div>
  );
}
