"use client";

import { useMemo, useState } from "react";
import { Camera, Hand, Play, RefreshCcw, Waves } from "lucide-react";
import { HandTrackingController } from "@/components/handtracking/hand-tracking-controller";
import { HandLandmarksOverlay } from "@/components/handtracking/hand-landmarks-overlay";
import { Button } from "@/components/ui/button";
import { LabViewport } from "@/components/sim/lab-viewport";
import {
  scenarioDefinitions,
  scenarioDefinitionsById,
} from "@/data/scenarios/scenario-definitions";
import {
  structureDefinitions,
  structureDefinitionsById,
} from "@/data/structures/structure-definitions";
import { evaluateSimulation } from "@/lib/simulation/evaluate-simulation";
import { cn } from "@/lib/utils";
import { useCityLabStore } from "@/stores/use-city-lab-store";
import {
  ScenarioId,
  SimulationMetrics,
  StructureId,
  VisualizationMode,
} from "@/types/citylab";

const visualizationOptions: Array<{ value: VisualizationMode; label: string }> = [
  { value: "wireframe", label: "Wire" },
  { value: "pressure", label: "3D Pressure" },
];

const gestureChips = [
  { emoji: "✊", label: "Rotate view" },
  { emoji: "🤏", label: "Flow +" },
  { emoji: "🙅", label: "No zoom" },
];

export function CityLabShell() {
  const structureId = useCityLabStore((state) => state.structureId);
  const scenarioId = useCityLabStore((state) => state.scenarioId);
  const visualizationMode = useCityLabStore((state) => state.visualizationMode);
  const parameters = useCityLabStore((state) => state.parameters);
  const simulationIntensity = useCityLabStore((state) => state.simulationIntensity);
  const flowDirection = useCityLabStore((state) => state.flowDirection);
  const handTrackingEnabled = useCityLabStore((state) => state.handTrackingEnabled);
  const handTrackingStatus = useCityLabStore((state) => state.handTrackingStatus);
  const handPose = useCityLabStore((state) => state.handPose);
  const handLandmarks = useCityLabStore((state) => state.handLandmarks);
  const resetViewToken = useCityLabStore((state) => state.resetViewToken);
  const selectStructure = useCityLabStore((state) => state.selectStructure);
  const setScenario = useCityLabStore((state) => state.setScenario);
  const setVisualizationMode = useCityLabStore((state) => state.setVisualizationMode);
  const toggleHandTracking = useCityLabStore((state) => state.toggleHandTracking);
  const resetCurrentSetup = useCityLabStore((state) => state.resetCurrentSetup);
  const triggerResetView = useCityLabStore((state) => state.triggerResetView);

  const [showSetup, setShowSetup] = useState(true);

  const structure = structureDefinitionsById[structureId];
  const scenario = scenarioDefinitionsById[scenarioId];

  const { metrics } = useMemo(
    () =>
      evaluateSimulation({
        structureId,
        scenarioId,
        parameters,
        simulationIntensity,
        flowDirection,
      }),
    [flowDirection, parameters, scenarioId, simulationIntensity, structureId],
  );

  const cameraLabel =
    handTrackingStatus === "active"
      ? "Live"
      : handTrackingEnabled && handTrackingStatus === "loading"
        ? "Loading"
        : handTrackingEnabled
          ? "Issue"
          : "Off";

  const metricItems = [
    { label: "Structure", value: structure.shortLabel },
    { label: "Flow", value: `${metrics.flowSpeed.toFixed(1)} m/s` },
    { label: "Intensity", value: `${metrics.intensity}%` },
    { label: "Critical", value: `${metrics.criticality}%` },
    { label: "Response", value: `${getScenarioFocusMetric(scenarioId, metrics).value}%` },
  ];

  const startSimulation = () => {
    setShowSetup(false);
    toggleHandTracking(true);
  };

  const resetView = () => {
    resetCurrentSetup();
    triggerResetView();
  };

  return (
    <div className="relative h-screen overflow-hidden bg-[#04070d] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(30,60,94,0.34),rgba(4,7,13,1)_58%)]" />

      <HandTrackingController
        className="pointer-events-none absolute inset-0 z-0 block bg-[#04070d]"
        videoClassName="h-full w-full object-contain scale-x-[-1] opacity-82 brightness-[0.38] contrast-[1.08] saturate-[0.62]"
      />

      <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(3,6,12,0.24),rgba(3,6,12,0.78))]" />

      <div
        className={cn(
          "relative z-10 h-full w-full transition duration-300",
          showSetup && "scale-[0.99] blur-[12px]",
        )}
      >
        <LabViewport
          className="absolute inset-0"
          structureId={structureId}
          scenarioId={scenarioId}
          parameters={parameters}
          visualizationMode={visualizationMode}
          simulationIntensity={simulationIntensity}
          flowDirection={flowDirection}
          metrics={metrics}
          handPose={handPose}
          handLandmarks={handLandmarks}
          handTrackingStatus={handTrackingStatus}
          handTrackingEnabled={handTrackingEnabled}
          resetViewToken={resetViewToken}
        />

        <HandLandmarksOverlay
          landmarks={handLandmarks}
          status={handTrackingStatus}
          mode="full"
          className="z-[2]"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#02050b]/88 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#02050b]/90 to-transparent" />

        <div className="absolute inset-x-3 top-3 z-20">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-2">
            <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/42 px-3 py-2 backdrop-blur-xl">
              <div className="rounded-full border border-cyan-300/24 bg-cyan-300/10 p-1.5 text-cyan-100">
                <Waves className="size-3.5" />
              </div>
              <span className="text-sm font-semibold text-white">CityLab</span>
              <span className="rounded-full border border-white/10 bg-white/6 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-white/56">
                {structure.shortLabel}
              </span>
              <span className="rounded-full border border-white/10 bg-white/6 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-white/56">
                {scenario.shortLabel}
              </span>
              <span className="rounded-full border border-white/10 bg-white/6 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-white/56">
                Cam {cameraLabel}
              </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <Button
                size="sm"
                variant={handTrackingEnabled ? "primary" : "secondary"}
                onClick={() => toggleHandTracking()}
              >
                <Camera className="size-3.5" />
                Camera
              </Button>
              <Button size="sm" onClick={resetView}>
                <RefreshCcw className="size-3.5" />
                Reset
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowSetup(true)}>
                <Hand className="size-3.5" />
                Guide
              </Button>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-3 top-14 z-20">
          <div className="mx-auto flex max-w-[760px] items-center justify-center gap-2">
            {gestureChips.map((chip) => (
              <div
                key={chip.label}
                className="rounded-full border border-white/10 bg-slate-950/34 px-3 py-1 text-[11px] text-white/68 backdrop-blur-xl"
              >
                <span className="mr-1.5">{chip.emoji}</span>
                {chip.label}
              </div>
            ))}
          </div>
        </div>

        <div className="absolute left-3 top-24 z-20">
          <div className="pointer-events-auto flex w-[190px] flex-col gap-2 rounded-[22px] border border-white/10 bg-slate-950/38 p-3 backdrop-blur-xl">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/42">Structure</p>
            <div className="grid grid-cols-2 gap-2">
              {structureDefinitions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectStructure(item.id)}
                  className={cn(
                    "rounded-full border px-2 py-1.5 text-[11px] transition",
                    item.id === structureId
                      ? "border-cyan-200/28 bg-cyan-300/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/64 hover:text-white",
                  )}
                >
                  {item.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="pointer-events-auto mt-2 flex w-[190px] flex-col gap-2 rounded-[22px] border border-white/10 bg-slate-950/38 p-3 backdrop-blur-xl">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/42">View</p>
            <div className="grid grid-cols-2 gap-2">
              {visualizationOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setVisualizationMode(option.value)}
                  className={cn(
                    "rounded-full border px-2 py-1.5 text-[11px] transition",
                    option.value === visualizationMode
                      ? "border-cyan-200/28 bg-cyan-300/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/64 hover:text-white",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="absolute right-3 top-24 z-20">
          <div className="pointer-events-auto flex w-[170px] flex-col gap-2 rounded-[22px] border border-white/10 bg-slate-950/38 p-3 backdrop-blur-xl">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/42">Scenario</p>
            <div className="flex flex-col gap-2">
              {scenarioDefinitions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScenario(item.id)}
                  className={cn(
                    "rounded-full border px-2 py-1.5 text-[11px] transition",
                    item.id === scenarioId
                      ? "border-cyan-200/28 bg-cyan-300/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/64 hover:text-white",
                  )}
                >
                  {item.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="absolute inset-x-3 bottom-3 z-20">
          <div className="mx-auto flex max-w-[1180px] gap-2">
            {metricItems.map((item) => (
              <div
                key={item.label}
                className="flex min-w-0 flex-1 items-center justify-between rounded-[18px] border border-white/10 bg-slate-950/40 px-3 py-2 backdrop-blur-xl"
              >
                <span className="truncate text-[10px] uppercase tracking-[0.14em] text-white/42">
                  {item.label}
                </span>
                <span className="ml-3 whitespace-nowrap text-sm font-semibold text-white">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showSetup ? (
        <SetupOverlay
          structureId={structureId}
          scenarioId={scenarioId}
          onSelectStructure={selectStructure}
          onSelectScenario={setScenario}
          onStart={startSimulation}
        />
      ) : null}
    </div>
  );
}

function SetupOverlay({
  structureId,
  scenarioId,
  onSelectStructure,
  onSelectScenario,
  onStart,
}: {
  structureId: StructureId;
  scenarioId: ScenarioId;
  onSelectStructure: (id: StructureId) => void;
  onSelectScenario: (id: ScenarioId) => void;
  onStart: () => void;
}) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/42 px-4 backdrop-blur-xl">
      <div className="w-full max-w-4xl rounded-[30px] border border-white/12 bg-[linear-gradient(180deg,rgba(11,19,29,0.96),rgba(7,12,20,0.96))] p-5 shadow-[0_40px_120px_rgba(0,0,0,0.36)]">
        <div className="grid gap-5 md:grid-cols-2">
          <section>
            <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-white/46">
              Structure
            </p>
            <div className="grid grid-cols-2 gap-2">
              {structureDefinitions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectStructure(item.id)}
                  className={cn(
                    "rounded-[18px] border px-3 py-3 text-sm transition",
                    item.id === structureId
                      ? "border-cyan-200/32 bg-cyan-300/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/68 hover:text-white",
                  )}
                >
                  {item.shortLabel}
                </button>
              ))}
            </div>
          </section>

          <section>
            <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-white/46">
              Scenario
            </p>
            <div className="grid grid-cols-2 gap-2">
              {scenarioDefinitions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectScenario(item.id)}
                  className={cn(
                    "rounded-[18px] border px-3 py-3 text-sm transition",
                    item.id === scenarioId
                      ? "border-cyan-200/32 bg-cyan-300/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/68 hover:text-white",
                  )}
                >
                  {item.shortLabel}
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-5 flex justify-end">
          <Button variant="primary" onClick={onStart}>
            <Play className="size-4" />
            Simulate
          </Button>
        </div>
      </div>
    </div>
  );
}

function getScenarioFocusMetric(scenarioId: ScenarioId, metrics: SimulationMetrics) {
  switch (scenarioId) {
    case "extreme-storm":
      return { value: metrics.turbulence };
    default:
      return { value: metrics.pressurePeak };
  }
}
