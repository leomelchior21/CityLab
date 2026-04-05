import { scenarioDefinitionsById } from "@/data/scenarios/scenario-definitions";
import {
  ScenarioId,
  SimulationFeedbackItem,
  SimulationMetrics,
  StructureId,
  StructureParameters,
} from "@/types/citylab";
import { clamp, normalizeAngle, shortestAngleDelta } from "@/lib/utils";

const structureProfile: Record<
  StructureId,
  {
    drag: number;
    turbulence: number;
    ventilation: number;
    solar: number;
    stress: number;
  }
> = {
  conical: { drag: 0.78, turbulence: 0.74, ventilation: 0.92, solar: 0.96, stress: 0.9 },
  cylindrical: { drag: 0.84, turbulence: 0.8, ventilation: 0.9, solar: 0.96, stress: 0.92 },
  square: { drag: 1.18, turbulence: 1.14, ventilation: 0.8, solar: 1, stress: 1 },
  rectangle: { drag: 1.24, turbulence: 1.18, ventilation: 0.78, solar: 1.02, stress: 1.02 },
  circle: { drag: 0.8, turbulence: 0.78, ventilation: 0.9, solar: 0.95, stress: 0.9 },
  oval: { drag: 0.76, turbulence: 0.72, ventilation: 0.94, solar: 0.96, stress: 0.9 },
  geodesic: { drag: 0.92, turbulence: 0.88, ventilation: 1.04, solar: 0.94, stress: 0.84 },
  tetrahedron: { drag: 1.1, turbulence: 1.06, ventilation: 0.76, solar: 1.04, stress: 1.08 },
  pyramid: { drag: 1.04, turbulence: 0.98, ventilation: 0.84, solar: 1, stress: 1.02 },
  twisted: { drag: 0.88, turbulence: 0.74, ventilation: 1.02, solar: 1, stress: 0.96 },
};

function radians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function angleInfluence(a: number, b: number) {
  const delta = Math.abs(shortestAngleDelta(a, b));
  return Math.abs(Math.cos(radians(delta)));
}

function computeFlowSpeed(scenarioId: ScenarioId, intensity: number) {
  return scenarioId === "extreme-storm"
    ? Number((0.24 * intensity + 8.8).toFixed(1))
    : Number((0.18 * intensity + 6.6).toFixed(1));
}

export function evaluateSimulation(input: {
  structureId: StructureId;
  scenarioId: ScenarioId;
  parameters: StructureParameters;
  simulationIntensity: number;
  flowDirection: number;
}) {
  const { structureId, scenarioId, parameters, simulationIntensity, flowDirection } = input;
  const structure = structureProfile[structureId];
  const scenario = scenarioDefinitionsById[scenarioId];
  const intensity = clamp(simulationIntensity, 5, 100);

  const flowAlignment = angleInfluence(parameters.orientation, flowDirection);
  const crossFlow = 1 - flowAlignment;
  const diagonalSpread = angleInfluence(parameters.orientation + 45, flowDirection);
  const effectiveWidth =
    parameters.width * flowAlignment + parameters.depth * (1 - flowAlignment);
  const frontalArea = effectiveWidth * parameters.height;
  const slenderness = parameters.height / Math.max(parameters.width, 1);
  const streamlining =
    parameters.edgeRadius * 0.4 + parameters.twist * 0.46 + parameters.curvature * 0.24;
  const shellPorosity = parameters.porosity * 0.6 + (1 - parameters.facadeDensity) * 0.24;
  const baseThickness = parameters.structuralThickness * 0.75;

  const scenarioPressureBoost = scenarioId === "extreme-storm" ? 1.36 : 1;

  const pressurePeak = clamp(
    18 +
      intensity * 0.64 * structure.drag * scenarioPressureBoost +
      frontalArea * 0.15 -
      streamlining * 40 -
      shellPorosity * 24,
    6,
    100,
  );

  const turbulence = clamp(
    12 +
      intensity * 0.58 * structure.turbulence +
      crossFlow * 18 +
      diagonalSpread * 10 +
      slenderness * 4.5 -
      (parameters.twist * 28 + parameters.edgeRadius * 16 + shellPorosity * 18),
    4,
    100,
  );

  const aerodynamicEfficiency = clamp(
    88 -
      pressurePeak * 0.44 -
      turbulence * 0.3 +
      streamlining * 36 +
      shellPorosity * 20 +
      (1 - structure.drag) * 30,
    8,
    99,
  );

  const ventilationScore = clamp(
    26 +
      shellPorosity * 48 +
      parameters.curvature * 14 +
      parameters.twist * 14 +
      structure.ventilation * 12 -
      parameters.facadeDensity * 18,
    6,
    100,
  );

  const solarExposure = clamp(
    34 + parameters.height * 0.4 + structure.solar * 20 - parameters.porosity * 16,
    8,
    100,
  );

  const waterRisk = clamp(12 + intensity * 0.12 + parameters.width * 0.5, 4, 100);

  const heatRetention = clamp(18 + intensity * 0.14 + parameters.depth * 0.8, 6, 100);

  const stressIndex = clamp(
    22 +
      intensity * 0.38 +
      slenderness * 9 +
      parameters.lean * 24 +
      parameters.height * 0.42 +
      structure.stress * 8 -
      parameters.structuralThickness * 20 -
      shellPorosity * 10,
    8,
    100,
  );

  const stability = clamp(
    92 -
      stressIndex * 0.5 -
      pressurePeak * 0.2 +
      baseThickness * 32 +
      Math.min(parameters.width, parameters.depth) * 1.8,
    5,
    100,
  );

  const dragEstimate = Number(
    clamp(
      0.38 +
        pressurePeak / 78 +
        turbulence / 140 -
        streamlining / 4 -
        shellPorosity / 4,
      0.28,
      2.4,
    ).toFixed(2),
  );

  const criticality = clamp(
    pressurePeak * 0.3 + turbulence * 0.24 + stressIndex * 0.24 - stability * 0.2,
    6,
    100,
  );

  const metrics: SimulationMetrics = {
    intensity,
    directionDegrees: normalizeAngle(flowDirection),
    flowSpeed: computeFlowSpeed(scenarioId, intensity),
    stability: Math.round(stability),
    aerodynamicEfficiency: Math.round(aerodynamicEfficiency),
    pressurePeak: Math.round(pressurePeak),
    turbulence: Math.round(turbulence),
    ventilationScore: Math.round(ventilationScore),
    solarExposure: Math.round(solarExposure),
    stressIndex: Math.round(stressIndex),
    waterRisk: Math.round(waterRisk),
    heatRetention: Math.round(heatRetention),
    criticality: Math.round(criticality),
    dragEstimate,
  };

  return {
    metrics,
    feedback: buildFeedback({
      structureId,
      scenarioId,
      parameters,
      metrics,
      scenarioLabel: scenario.label,
    }),
  };
}

function buildFeedback(input: {
  structureId: StructureId;
  scenarioId: ScenarioId;
  parameters: StructureParameters;
  metrics: SimulationMetrics;
  scenarioLabel: string;
}) {
  const { structureId, scenarioId, parameters, metrics, scenarioLabel } = input;
  const items: SimulationFeedbackItem[] = [];

  if (metrics.pressurePeak > 72) {
    items.push({
      id: "pressure-zone",
      title: "High suction band",
      detail:
        "The current windward profile is pulling a concentrated pressure band around the main face and shoulders.",
      tone: "warning",
    });
  }

  if (metrics.turbulence > 62) {
    items.push({
      id: "wake-warning",
      title: "Wake is unstable",
      detail:
        "Downstream flow is separating hard and feeding a visible unstable wake behind the structure.",
      tone: "warning",
    });
  }

  if (parameters.twist > 0.22 && metrics.turbulence < 58) {
    items.push({
      id: "twist-benefit",
      title: "Twist is helping",
      detail:
        "The rotation is diffusing the wake and softening lateral load concentration across the form.",
      tone: "positive",
    });
  }

  if (structureId === "square" || structureId === "rectangle" || structureId === "tetrahedron") {
    items.push({
      id: "sharp-edge-note",
      title: "Sharp edges read clearly",
      detail:
        "This geometry exaggerates lateral pressure transitions, which makes scenario differences easy to compare.",
      tone: "neutral",
    });
  }

  if (scenarioId === "extreme-storm") {
    items.push({
      id: "storm-note",
      title: "Storm mode amplifies separation",
      detail:
        "The stronger field intensifies suction and wake shedding, especially on broad or faceted bodies.",
      tone: "neutral",
    });
  }

  if (items.length < 3) {
    items.push({
      id: "scenario-context",
      title: `${scenarioLabel} remains readable`,
      detail:
        "The current response is coherent and the particle field should reveal how pressure wraps and releases around the structure.",
      tone: "neutral",
    });
  }

  return items.slice(0, 4);
}
