import { Color } from "three";
import { LegendDefinition, ScenarioId, VisualizationMode } from "@/types/citylab";

export function getVisualizationLegend(
  mode: VisualizationMode,
  scenarioId: ScenarioId,
): LegendDefinition | null {
  void scenarioId;

  if (mode !== "pressure") {
    return null;
  }

  return {
    label: "Pressure map",
    description: "Blue indicates suction, warm tones indicate concentrated pressure.",
    stops: [
      { value: "Low", color: "#214ef8" },
      { value: "Medium", color: "#2cd6ff" },
      { value: "High", color: "#90ff55" },
      { value: "Peak", color: "#ff5135" },
    ],
  };
}

export function colorFromRamp(value: number, palette: VisualizationMode) {
  void palette;

  const t = Math.min(Math.max(value, 0), 1);

  return new Color().setRGB(
    multiStopChannel(t, [0.13, 0.05, 0.12, 0.4, 1]),
    multiStopChannel(t, [0.3, 0.42, 0.9, 0.92, 0.36]),
    multiStopChannel(t, [0.96, 1, 0.38, 0.12, 0.15]),
  );
}

function multiStopChannel(alpha: number, stops: number[]) {
  const scaled = alpha * (stops.length - 1);
  const index = Math.floor(scaled);
  const local = scaled - index;
  const start = stops[index] ?? stops[stops.length - 1];
  const end = stops[index + 1] ?? start;
  return start + (end - start) * local;
}
