import {
  Camera,
  GitCompareArrows,
  Hand,
  RefreshCcw,
  Save,
  Waves,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  GestureMode,
  ScenarioDefinition,
  SimulationMetrics,
  StructureDefinition,
  VisualizationMode,
} from "@/types/citylab";

const gestureOptions: Array<{ label: string; value: GestureMode }> = [
  { label: "Navigation", value: "navigation" },
  { label: "Form", value: "form" },
  { label: "Scenario", value: "scenario" },
];

const visualizationLabels: Record<VisualizationMode, string> = {
  wireframe: "Wireframe",
  pressure: "Pressure",
};

type TopBarProps = {
  structure: StructureDefinition;
  scenario: ScenarioDefinition;
  visualizationMode: VisualizationMode;
  setVisualizationMode: (mode: VisualizationMode) => void;
  gestureMode: GestureMode;
  setGestureMode: (mode: GestureMode) => void;
  metrics: SimulationMetrics;
  handTrackingEnabled: boolean;
  onToggleHandTracking: () => void;
  onReset: () => void;
  onSave: () => void;
  onToggleComparison: () => void;
  comparisonActive: boolean;
};

export function TopBar({
  structure,
  scenario,
  visualizationMode,
  setVisualizationMode,
  gestureMode,
  setGestureMode,
  metrics,
  handTrackingEnabled,
  onToggleHandTracking,
  onReset,
  onSave,
  onToggleComparison,
  comparisonActive,
}: TopBarProps) {
  return (
    <header className="rounded-[30px] border border-white/10 bg-slate-950/65 px-4 py-4 shadow-[0_18px_50px_rgba(0,0,0,0.28)] backdrop-blur-xl">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl border border-cyan-300/25 bg-cyan-300/10 p-3 text-cyan-100">
            <Waves className="size-5" />
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-[0.02em] text-white">
                CityLab
              </h1>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/48">
                {scenario.label}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/48">
                {visualizationLabels[visualizationMode]} mode
              </span>
            </div>
            <p className="max-w-3xl text-sm text-white/66">
              {structure.label} in {scenario.label}. Current intensity {metrics.intensity}
              %, flow speed {metrics.flowSpeed.toFixed(1)} m/s, criticality{" "}
              {metrics.criticality}%.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={handTrackingEnabled ? "primary" : "secondary"}
            onClick={onToggleHandTracking}
          >
            <Hand className="size-4" />
            {handTrackingEnabled ? "Webcam Active" : "Enable Webcam"}
          </Button>
          <Button onClick={onReset}>
            <RefreshCcw className="size-4" />
            Reset
          </Button>
          <Button onClick={onSave}>
            <Save className="size-4" />
            Save Preset
          </Button>
          <Button
            variant={comparisonActive ? "primary" : "secondary"}
            onClick={onToggleComparison}
          >
            <GitCompareArrows className="size-4" />
            {comparisonActive ? "Hide Compare" : "Compare"}
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
          {(Object.keys(visualizationLabels) as VisualizationMode[]).map((mode) => {
            const active = mode === visualizationMode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setVisualizationMode(mode)}
                className={`whitespace-nowrap rounded-full border px-3 py-2 text-xs transition ${
                  active
                    ? "border-cyan-200/40 bg-cyan-200/10 text-cyan-50"
                    : "border-white/10 bg-white/[0.03] text-white/58 hover:text-white/88"
                }`}
              >
                {visualizationLabels[mode]}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/58 md:flex">
            <Camera className="size-4" />
            Orbital camera
          </div>
          <div className="w-full xl:w-[320px]">
            <SegmentedControl
              options={gestureOptions}
              value={gestureMode}
              onChange={setGestureMode}
              compact
            />
          </div>
        </div>
      </div>
    </header>
  );
}
