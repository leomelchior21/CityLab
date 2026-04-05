import { create } from "zustand";
import { scenarioDefinitionsById } from "@/data/scenarios/scenario-definitions";
import { structureDefinitionsById } from "@/data/structures/structure-definitions";
import { defaultSnapshots } from "@/lib/presets/default-presets";
import { clamp, normalizeAngle, uid } from "@/lib/utils";
import {
  GestureMode,
  HandLandmarkPoint,
  HandPoseFrame,
  HandTrackingStatus,
  ScenarioId,
  SimulationFeedbackItem,
  SimulationMetrics,
  StructureId,
  StructureParameters,
  StructureSnapshot,
  VisualizationMode,
} from "@/types/citylab";

type CityLabState = {
  structureId: StructureId;
  scenarioId: ScenarioId;
  visualizationMode: VisualizationMode;
  gestureMode: GestureMode;
  parameters: StructureParameters;
  simulationIntensity: number;
  flowDirection: number;
  handTrackingEnabled: boolean;
  handTrackingStatus: HandTrackingStatus;
  handTrackingMessage: string;
  handLandmarks: HandLandmarkPoint[];
  handPose: HandPoseFrame | null;
  savedSnapshots: StructureSnapshot[];
  comparisonSnapshotId: string | null;
  resetViewToken: number;
  selectStructure: (structureId: StructureId) => void;
  setScenario: (scenarioId: ScenarioId) => void;
  setVisualizationMode: (mode: VisualizationMode) => void;
  setGestureMode: (mode: GestureMode) => void;
  updateParameter: <K extends keyof StructureParameters>(
    key: K,
    value: StructureParameters[K],
  ) => void;
  setSimulationIntensity: (value: number) => void;
  setFlowDirection: (value: number) => void;
  toggleHandTracking: (force?: boolean) => void;
  setHandTrackingState: (payload: {
    status: HandTrackingStatus;
    message?: string;
  }) => void;
  setHandTrackingResult: (payload: {
    landmarks: HandLandmarkPoint[];
    pose: HandPoseFrame | null;
  }) => void;
  clearHandTracking: () => void;
  saveSnapshot: (payload: {
    metrics: SimulationMetrics;
    feedback: SimulationFeedbackItem[];
  }) => void;
  setComparisonSnapshot: (snapshotId: string | null) => void;
  applySnapshot: (snapshotId: string) => void;
  removeSnapshot: (snapshotId: string) => void;
  resetCurrentSetup: () => void;
  triggerResetView: () => void;
};

const initialStructureId: StructureId = "square";
const initialScenarioId: ScenarioId = "wind-tunnel";

export const useCityLabStore = create<CityLabState>((set, get) => ({
  structureId: initialStructureId,
  scenarioId: initialScenarioId,
  visualizationMode: "wireframe",
  gestureMode: "navigation",
  parameters: { ...structureDefinitionsById[initialStructureId].defaultParameters },
  simulationIntensity: scenarioDefinitionsById[initialScenarioId].defaultIntensity,
  flowDirection: scenarioDefinitionsById[initialScenarioId].defaultFlowDirection,
  handTrackingEnabled: false,
  handTrackingStatus: "idle",
  handTrackingMessage:
    "Hand tracking is off. Enable webcam control or continue with precise sliders.",
  handLandmarks: [],
  handPose: null,
  savedSnapshots: defaultSnapshots,
  comparisonSnapshotId: defaultSnapshots[0]?.id ?? null,
  resetViewToken: 0,
  selectStructure: (structureId) => {
    const definition = structureDefinitionsById[structureId];
    set({
      structureId,
      parameters: { ...definition.defaultParameters },
      visualizationMode: get().visualizationMode,
    });
  },
  setScenario: (scenarioId) => {
    const scenario = scenarioDefinitionsById[scenarioId];
    set({
      scenarioId,
      simulationIntensity: scenario.defaultIntensity,
      flowDirection: scenario.defaultFlowDirection,
      visualizationMode: get().visualizationMode,
    });
  },
  setVisualizationMode: (visualizationMode) => set({ visualizationMode }),
  setGestureMode: (gestureMode) => set({ gestureMode }),
  updateParameter: (key, value) =>
    set((state) => ({
      parameters: {
        ...state.parameters,
        [key]: typeof value === "number" ? Number(value) : value,
      },
    })),
  setSimulationIntensity: (value) =>
    set({ simulationIntensity: clamp(value, 5, 100) }),
  setFlowDirection: (value) => set({ flowDirection: normalizeAngle(value) }),
  toggleHandTracking: (force) =>
    set((state) => ({
      handTrackingEnabled: force ?? !state.handTrackingEnabled,
      handTrackingMessage:
        force === false || (!force && state.handTrackingEnabled)
          ? "Hand tracking paused. Sliders and mouse controls remain active."
          : "Initializing webcam and gesture model...",
    })),
  setHandTrackingState: ({ status, message }) =>
    set({
      handTrackingStatus: status,
      handTrackingMessage:
        message ??
        (status === "active"
          ? "Hand tracking is live. Open your palm to steer the active gesture mode."
          : "Hand tracking status updated."),
    }),
  setHandTrackingResult: ({ landmarks, pose }) =>
    set({
      handLandmarks: landmarks,
      handPose: pose,
    }),
  clearHandTracking: () =>
    set({
      handLandmarks: [],
      handPose: null,
    }),
  saveSnapshot: ({ metrics, feedback }) =>
    set((state) => {
      const nextIndex = state.savedSnapshots.length + 1;
      const snapshot: StructureSnapshot = {
        id: uid("snapshot"),
        label: `Variant ${String(nextIndex).padStart(2, "0")}`,
        structureId: state.structureId,
        scenarioId: state.scenarioId,
        visualizationMode: state.visualizationMode,
        parameters: { ...state.parameters },
        simulationIntensity: state.simulationIntensity,
        flowDirection: state.flowDirection,
        metrics,
        feedback,
        createdAt: Date.now(),
      };

      return {
        savedSnapshots: [snapshot, ...state.savedSnapshots].slice(0, 8),
        comparisonSnapshotId: snapshot.id,
      };
    }),
  setComparisonSnapshot: (comparisonSnapshotId) => set({ comparisonSnapshotId }),
  applySnapshot: (snapshotId) => {
    const snapshot = get().savedSnapshots.find((item) => item.id === snapshotId);

    if (!snapshot) {
      return;
    }

    set({
      structureId: snapshot.structureId,
      scenarioId: snapshot.scenarioId,
      visualizationMode: snapshot.visualizationMode,
      parameters: { ...snapshot.parameters },
      simulationIntensity: snapshot.simulationIntensity,
      flowDirection: snapshot.flowDirection,
    });
  },
  removeSnapshot: (snapshotId) =>
    set((state) => ({
      savedSnapshots: state.savedSnapshots.filter((item) => item.id !== snapshotId),
      comparisonSnapshotId:
        state.comparisonSnapshotId === snapshotId
          ? state.savedSnapshots.find((item) => item.id !== snapshotId)?.id ?? null
          : state.comparisonSnapshotId,
    })),
  resetCurrentSetup: () => {
    const { structureId, scenarioId } = get();
    set({
      parameters: { ...structureDefinitionsById[structureId].defaultParameters },
      simulationIntensity: scenarioDefinitionsById[scenarioId].defaultIntensity,
      flowDirection: scenarioDefinitionsById[scenarioId].defaultFlowDirection,
      handPose: null,
      handLandmarks: [],
    });
  },
  triggerResetView: () =>
    set((state) => ({
      resetViewToken: state.resetViewToken + 1,
    })),
}));
