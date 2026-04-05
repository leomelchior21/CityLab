import { structureDefinitions } from "@/data/structures/structure-definitions";
import { scenarioDefinitions } from "@/data/scenarios/scenario-definitions";
import { RangeField } from "@/components/ui/range-field";
import { Panel } from "@/components/ui/panel";
import {
  ScenarioId,
  StructureId,
  StructureParameters,
} from "@/types/citylab";

const parameterSections: Array<{
  key: keyof StructureParameters;
  label: string;
  min: number;
  max: number;
  step: number;
}> = [
  { key: "height", label: "Height", min: 4, max: 26, step: 0.1 },
  { key: "width", label: "Width", min: 4, max: 20, step: 0.1 },
  { key: "depth", label: "Depth", min: 3.5, max: 16, step: 0.1 },
  { key: "segments", label: "Segments", min: 4, max: 20, step: 1 },
  { key: "curvature", label: "Curvature", min: 0, max: 0.8, step: 0.01 },
  { key: "twist", label: "Twist", min: 0, max: 0.7, step: 0.01 },
  { key: "lean", label: "Lean", min: -0.35, max: 0.35, step: 0.01 },
  { key: "edgeRadius", label: "Edge Radius", min: 0, max: 0.4, step: 0.01 },
  { key: "porosity", label: "Porosity", min: 0, max: 0.75, step: 0.01 },
  { key: "facadeDensity", label: "Facade Density", min: 0.15, max: 0.95, step: 0.01 },
  {
    key: "structuralThickness",
    label: "Structure Thickness",
    min: 0.2,
    max: 1.2,
    step: 0.01,
  },
  { key: "orientation", label: "Orientation", min: 0, max: 360, step: 1 },
];

type SetupPanelProps = {
  structureId: StructureId;
  scenarioId: ScenarioId;
  parameters: StructureParameters;
  simulationIntensity: number;
  flowDirection: number;
  setStructure: (id: StructureId) => void;
  setScenario: (id: ScenarioId) => void;
  updateParameter: <K extends keyof StructureParameters>(
    key: K,
    value: StructureParameters[K],
  ) => void;
  setSimulationIntensity: (value: number) => void;
  setFlowDirection: (value: number) => void;
};

export function SetupPanel({
  structureId,
  scenarioId,
  parameters,
  simulationIntensity,
  flowDirection,
  setStructure,
  setScenario,
  updateParameter,
  setSimulationIntensity,
  setFlowDirection,
}: SetupPanelProps) {
  return (
    <Panel className="flex h-full flex-col p-5">
      <div className="space-y-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-cyan-200/74">
          Test setup
        </p>
        <h2 className="text-lg font-semibold text-white">Structure laboratory</h2>
        <p className="text-sm text-white/60">
          Start from a typology, refine the geometry, then load it into a test
          scenario.
        </p>
      </div>

      <div className="mt-5 space-y-5 overflow-y-auto pr-1">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-white">Base structure</h3>
            <span className="text-xs text-white/38">{structureDefinitions.length} options</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {structureDefinitions.map((structure) => {
              const active = structure.id === structureId;
              return (
                <button
                  key={structure.id}
                  type="button"
                  onClick={() => setStructure(structure.id)}
                  className={`rounded-3xl border px-3 py-3 text-left transition ${
                    active
                      ? "border-cyan-200/35 bg-cyan-300/10"
                      : "border-white/8 bg-white/[0.03] hover:border-white/14"
                  }`}
                >
                  <div className="mb-2 h-1.5 rounded-full" style={{ background: structure.accent }} />
                  <p className="text-sm font-medium text-white">{structure.shortLabel}</p>
                  <p className="mt-1 text-xs text-white/54">{structure.category}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-white">Scenario</h3>
            <span className="text-xs text-white/38">{scenarioDefinitions.length} modes</span>
          </div>
          <div className="space-y-2">
            {scenarioDefinitions.map((scenario) => {
              const active = scenario.id === scenarioId;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => setScenario(scenario.id)}
                  className={`w-full rounded-[24px] border px-4 py-3 text-left transition ${
                    active
                      ? "border-cyan-200/35 bg-cyan-300/10"
                      : "border-white/8 bg-white/[0.03] hover:border-white/14"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">{scenario.label}</p>
                      <p className="mt-1 text-xs text-white/54">{scenario.summary}</p>
                    </div>
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: scenario.accent }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
          <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
            <div className="space-y-4">
              <RangeField
                label="Test Intensity"
                value={simulationIntensity}
                min={5}
                max={100}
                step={1}
                unit="%"
                onChange={setSimulationIntensity}
              />
              <RangeField
                label="Flow Direction"
                value={flowDirection}
                min={0}
                max={360}
                step={1}
                unit="deg"
                onChange={setFlowDirection}
              />
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-white">Parametric edits</h3>
            <span className="text-xs text-white/38">Live updates</span>
          </div>
          <div className="space-y-3 rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
            {parameterSections.map((parameter) => (
              <RangeField
                key={parameter.key}
                label={parameter.label}
                value={parameters[parameter.key]}
                min={parameter.min}
                max={parameter.max}
                step={parameter.step}
                onChange={(value) => updateParameter(parameter.key, value)}
              />
            ))}
          </div>
        </section>
      </div>
    </Panel>
  );
}
