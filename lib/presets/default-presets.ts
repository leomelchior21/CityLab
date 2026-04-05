import { structureDefinitionsById } from "@/data/structures/structure-definitions";
import { StructureSnapshot } from "@/types/citylab";

export const defaultSnapshots: StructureSnapshot[] = [
  {
    id: "preset-square-wind",
    label: "Square Wind",
    structureId: "square",
    scenarioId: "wind-tunnel",
    visualizationMode: "pressure",
    parameters: structureDefinitionsById.square.defaultParameters,
    simulationIntensity: 56,
    flowDirection: 0,
    metrics: {
      intensity: 56,
      directionDegrees: 0,
      flowSpeed: 16.7,
      stability: 62,
      aerodynamicEfficiency: 44,
      pressurePeak: 74,
      turbulence: 68,
      ventilationScore: 32,
      solarExposure: 48,
      stressIndex: 58,
      waterRisk: 20,
      heatRetention: 30,
      criticality: 64,
      dragEstimate: 1.22,
    },
    feedback: [
      {
        id: "preset-pressure",
        title: "Broad windward pressure face",
        detail: "The square body keeps a strong frontal pressure zone under steady wind.",
        tone: "warning",
      },
    ],
    createdAt: Date.now() - 60000,
  },
];
