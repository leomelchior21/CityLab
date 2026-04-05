export type Vector3Tuple = [number, number, number];

export type StructureBuilderId =
  | "rounded-prism"
  | "cylindrical"
  | "elliptical-cylinder"
  | "conical"
  | "polyhedron";

export type StructureId =
  | "conical"
  | "cylindrical"
  | "square"
  | "rectangle"
  | "circle"
  | "oval"
  | "geodesic"
  | "tetrahedron"
  | "pyramid"
  | "twisted";

export type ScenarioId = "wind-tunnel" | "extreme-storm";

export type VisualizationMode = "wireframe" | "pressure";

export type GestureMode = "navigation" | "form" | "scenario";

export type HandTrackingStatus =
  | "idle"
  | "loading"
  | "active"
  | "unsupported"
  | "denied"
  | "error";

export type FeedbackTone = "positive" | "neutral" | "warning";

export interface StructureParameters {
  height: number;
  width: number;
  depth: number;
  segments: number;
  curvature: number;
  twist: number;
  lean: number;
  edgeRadius: number;
  porosity: number;
  facadeDensity: number;
  structuralThickness: number;
  orientation: number;
}

export interface StructureDefinition {
  id: StructureId;
  builderId: StructureBuilderId;
  label: string;
  shortLabel: string;
  category: string;
  summary: string;
  accent: string;
  defaultParameters: StructureParameters;
}

export interface ScenarioDefinition {
  id: ScenarioId;
  label: string;
  shortLabel: string;
  summary: string;
  accent: string;
  flowMedium: "air" | "water" | "solar" | "mixed" | "thermal";
  supportsFlowLines: boolean;
  defaultIntensity: number;
  defaultFlowDirection: number;
  defaultSunDirection: number;
}

export interface SimulationMetrics {
  intensity: number;
  directionDegrees: number;
  flowSpeed: number;
  stability: number;
  aerodynamicEfficiency: number;
  pressurePeak: number;
  turbulence: number;
  ventilationScore: number;
  solarExposure: number;
  stressIndex: number;
  waterRisk: number;
  heatRetention: number;
  criticality: number;
  dragEstimate: number;
}

export interface SimulationFeedbackItem {
  id: string;
  title: string;
  detail: string;
  tone: FeedbackTone;
}

export interface StructureSnapshot {
  id: string;
  label: string;
  structureId: StructureId;
  scenarioId: ScenarioId;
  visualizationMode: VisualizationMode;
  parameters: StructureParameters;
  simulationIntensity: number;
  flowDirection: number;
  metrics: SimulationMetrics;
  feedback: SimulationFeedbackItem[];
  createdAt: number;
}

export interface HandPoseFrame {
  center: { x: number; y: number };
  depth: number;
  openness: number;
  pinchStrength: number;
  rotation: number;
  tilt: number;
  gesture: "open" | "pinch" | "fist" | "neutral";
}

export interface HandLandmarkPoint {
  x: number;
  y: number;
  z: number;
}

export interface LegendStop {
  value: string;
  color: string;
}

export interface LegendDefinition {
  label: string;
  description: string;
  stops: LegendStop[];
}
