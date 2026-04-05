import { ScenarioDefinition, ScenarioId } from "@/types/citylab";

export const scenarioDefinitions: ScenarioDefinition[] = [
  {
    id: "wind-tunnel",
    label: "Wind",
    shortLabel: "Wind",
    summary: "Steady wind flow for reading suction, lateral load, and wake.",
    accent: "#89d6ff",
    flowMedium: "air",
    supportsFlowLines: true,
    defaultIntensity: 56,
    defaultFlowDirection: 0,
    defaultSunDirection: 120,
  },
  {
    id: "extreme-storm",
    label: "Storm",
    shortLabel: "Storm",
    summary: "High-energy storm field with stronger pressure and unstable wake.",
    accent: "#c4ccff",
    flowMedium: "mixed",
    supportsFlowLines: true,
    defaultIntensity: 82,
    defaultFlowDirection: 330,
    defaultSunDirection: 150,
  },
];

export const scenarioDefinitionsById = scenarioDefinitions.reduce<
  Record<ScenarioId, ScenarioDefinition>
>((accumulator, definition) => {
  accumulator[definition.id] = definition;
  return accumulator;
}, {} as Record<ScenarioId, ScenarioDefinition>);
