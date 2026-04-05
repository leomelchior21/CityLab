import { ArrowRight, Check, ChevronRight, Trash2 } from "lucide-react";
import { ColorLegend } from "@/components/visualization/color-legend";
import { MiniChart } from "@/components/ui/mini-chart";
import { MetricBar } from "@/components/ui/metric-bar";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { formatDelta } from "@/lib/utils";
import {
  LegendDefinition,
  SimulationFeedbackItem,
  SimulationMetrics,
  StructureSnapshot,
} from "@/types/citylab";

const metricOrder: Array<{
  key: keyof SimulationMetrics;
  label: string;
  better: "higher" | "lower";
}> = [
  { key: "pressurePeak", label: "Pressure peak", better: "lower" },
  { key: "turbulence", label: "Turbulence", better: "lower" },
  { key: "stability", label: "Stability", better: "higher" },
  { key: "aerodynamicEfficiency", label: "Aero efficiency", better: "higher" },
  { key: "ventilationScore", label: "Ventilation", better: "higher" },
  { key: "stressIndex", label: "Stress demand", better: "lower" },
];

type TechnicalPanelProps = {
  metrics: SimulationMetrics;
  feedback: SimulationFeedbackItem[];
  comparisonSnapshot: StructureSnapshot | null;
  snapshots: StructureSnapshot[];
  comparisonSnapshotId: string | null;
  onSetComparison: (id: string | null) => void;
  onApplySnapshot: (id: string) => void;
  onRemoveSnapshot: (id: string) => void;
  legend: LegendDefinition | null;
  handTrackingMessage: string;
};

export function TechnicalPanel({
  metrics,
  feedback,
  comparisonSnapshot,
  snapshots,
  comparisonSnapshotId,
  onSetComparison,
  onApplySnapshot,
  onRemoveSnapshot,
  legend,
  handTrackingMessage,
}: TechnicalPanelProps) {
  const chartValues = [
    metrics.pressurePeak,
    metrics.turbulence,
    metrics.stability,
    metrics.aerodynamicEfficiency,
    metrics.ventilationScore,
  ];

  return (
    <Panel className="flex h-full flex-col p-5">
      <div className="space-y-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-cyan-200/74">
          Technical readout
        </p>
        <h2 className="text-lg font-semibold text-white">Performance response</h2>
        <p className="text-sm text-white/60">
          Read the current structure response, compare iterations, and extract a
          short pedagogical takeaway.
        </p>
      </div>

      <div className="mt-5 space-y-5 overflow-y-auto pr-1">
        <section className="grid grid-cols-2 gap-3">
          <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/40">
              Test intensity
            </p>
            <p className="mt-2 text-3xl font-semibold text-white">{metrics.intensity}%</p>
            <p className="mt-2 text-xs text-white/52">Flow speed {metrics.flowSpeed} m/s</p>
          </div>
          <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/40">
              Criticality
            </p>
            <p className="mt-2 text-3xl font-semibold text-white">{metrics.criticality}%</p>
            <p className="mt-2 text-xs text-white/52">
              Direction {metrics.directionDegrees.toFixed(0)} deg
            </p>
          </div>
        </section>

        <section className="space-y-3 rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-white">Response profile</p>
              <p className="text-xs text-white/46">
                Pressure, wake, stability, and airflow in one quick read.
              </p>
            </div>
            {comparisonSnapshot ? (
              <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-[11px] text-cyan-100">
                vs {comparisonSnapshot.label}
              </span>
            ) : null}
          </div>
          <MiniChart values={chartValues} />
          <div className="space-y-4">
            {metricOrder.map((metric) => {
              const baselineValue = comparisonSnapshot?.metrics[metric.key];
              const delta =
                typeof baselineValue === "number" ? metrics[metric.key] - baselineValue : null;
              const isPositive =
                delta === null
                  ? false
                  : metric.better === "higher"
                    ? delta >= 0
                    : delta <= 0;

              return (
                <MetricBar
                  key={metric.key}
                  label={metric.label}
                  value={Number(metrics[metric.key])}
                  delta={delta}
                  tone={delta === null ? "default" : isPositive ? "positive" : "warning"}
                />
              );
            })}
          </div>
        </section>

        <section className="space-y-3 rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-white">Observations</p>
              <p className="text-xs text-white/46">
                Simple, scenario-aware notes reacting to the current geometry.
              </p>
            </div>
            <span className="text-xs text-white/42">{feedback.length} notes</span>
          </div>
          <div className="space-y-3">
            {feedback.map((item) => (
              <div
                key={item.id}
                className={`rounded-[22px] border p-4 ${
                  item.tone === "warning"
                    ? "border-amber-300/18 bg-amber-300/[0.06]"
                    : item.tone === "positive"
                      ? "border-emerald-300/16 bg-emerald-300/[0.05]"
                      : "border-white/8 bg-white/[0.03]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-full border border-white/8 bg-white/8 p-1 text-white/76">
                    {item.tone === "positive" ? (
                      <Check className="size-3.5" />
                    ) : (
                      <ChevronRight className="size-3.5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-white/62">{item.detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
          <div>
            <p className="text-sm font-medium text-white">Saved comparisons</p>
            <p className="mt-1 text-xs text-white/46">
              Save structural variants, load them back, or compare current
              performance against a previous snapshot.
            </p>
          </div>
          <div className="space-y-3">
            {snapshots.map((snapshot) => {
              const active = snapshot.id === comparisonSnapshotId;
              const pressureDelta = metrics.pressurePeak - snapshot.metrics.pressurePeak;
              const aeroDelta =
                metrics.aerodynamicEfficiency - snapshot.metrics.aerodynamicEfficiency;

              return (
                <div
                  key={snapshot.id}
                  className={`rounded-[22px] border p-4 ${
                    active
                      ? "border-cyan-200/28 bg-cyan-300/[0.07]"
                      : "border-white/8 bg-black/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">{snapshot.label}</p>
                      <p className="mt-1 text-xs text-white/52">
                        Pressure {snapshot.metrics.pressurePeak} | Aero{" "}
                        {snapshot.metrics.aerodynamicEfficiency}
                      </p>
                    </div>
                    <div className="text-right text-[11px] text-white/42">
                      <p>{formatDelta(pressureDelta)}</p>
                      <p>{formatDelta(aeroDelta)}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <Button
                      size="sm"
                      variant={active ? "primary" : "secondary"}
                      onClick={() => onSetComparison(active ? null : snapshot.id)}
                    >
                      <ArrowRight className="size-3.5" />
                      {active ? "Comparing" : "Compare"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onApplySnapshot(snapshot.id)}>
                      Load
                    </Button>
                    {!snapshot.id.startsWith("preset-") ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onRemoveSnapshot(snapshot.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <ColorLegend legend={legend} />
          <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
              Gesture status
            </p>
            <p className="mt-2 text-sm leading-6 text-white/66">{handTrackingMessage}</p>
          </div>
        </section>
      </div>
    </Panel>
  );
}
