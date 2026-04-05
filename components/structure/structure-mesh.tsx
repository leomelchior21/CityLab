"use client";

import { useMemo } from "react";
import { DoubleSide, Float32BufferAttribute, Vector3 } from "three";
import {
  buildParametricStructure,
  ParametricStructure,
} from "@/lib/geometry/structure-builders";
import { colorFromRamp } from "@/lib/simulation/visualization";
import { clamp } from "@/lib/utils";
import {
  ScenarioId,
  StructureId,
  StructureParameters,
  VisualizationMode,
} from "@/types/citylab";

type StructureMeshProps = {
  structureId: StructureId;
  parameters: StructureParameters;
  structure?: ParametricStructure;
  scenarioId: ScenarioId;
  visualizationMode: VisualizationMode;
  simulationIntensity: number;
  flowDirection: number;
  sunDirection: number;
};

export function StructureMesh({
  structureId,
  parameters,
  structure,
  visualizationMode,
  simulationIntensity,
  flowDirection,
  sunDirection,
}: StructureMeshProps) {
  const activeStructure = useMemo(
    () => structure ?? buildParametricStructure(structureId, parameters),
    [parameters, structure, structureId],
  );

  const visualizedParts = useMemo(() => {
    return activeStructure.parts.map((part) => ({
      ...part,
      geometry: applyVisualization(part.geometry, {
        parameters,
        visualizationMode,
        simulationIntensity,
        flowDirection,
        sunDirection,
      }),
    }));
  }, [
    activeStructure.parts,
    flowDirection,
    parameters,
    simulationIntensity,
    sunDirection,
    visualizationMode,
  ]);

  return (
    <group rotation={[0, (parameters.orientation * Math.PI) / 180, 0]}>
      {visualizedParts.map((part) => (
        <mesh key={part.key} geometry={part.geometry} castShadow receiveShadow>
          {visualizationMode === "wireframe" ? (
            <meshBasicMaterial
              color="#d8f4ff"
              transparent
              opacity={part.opacity ?? 0.84}
              wireframe
            />
          ) : (
            <meshStandardMaterial
              vertexColors
              metalness={0.08}
              roughness={0.28}
              side={DoubleSide}
              transparent
              opacity={part.opacity ?? 0.96}
            />
          )}
        </mesh>
      ))}
    </group>
  );
}

function applyVisualization(
  baseGeometry: ReturnType<typeof buildParametricStructure>["parts"][number]["geometry"],
  context: {
    parameters: StructureParameters;
    visualizationMode: VisualizationMode;
    simulationIntensity: number;
    flowDirection: number;
    sunDirection: number;
  },
) {
  const geometry = baseGeometry.clone();

  if (context.visualizationMode !== "pressure") {
    return geometry;
  }

  const positions = geometry.attributes.position;
  const normals = geometry.attributes.normal;
  const colors: number[] = [];
  const flowRadians =
    ((context.flowDirection - context.parameters.orientation) * Math.PI) / 180;
  const incomingFlow = new Vector3(-Math.cos(flowRadians), 0, -Math.sin(flowRadians));
  const lateralFlow = new Vector3(-incomingFlow.z, 0, incomingFlow.x).normalize();
  const position = new Vector3();
  const normal = new Vector3();

  for (let index = 0; index < positions.count; index += 1) {
    position.fromBufferAttribute(positions, index);
    normal.fromBufferAttribute(normals, index).normalize();

    const normalizedY = clamp(position.y / Math.max(context.parameters.height, 1), 0, 1);
    const incomingPressure = clamp(normal.dot(incomingFlow), 0, 1);
    const wake = clamp(normal.dot(incomingFlow.clone().multiplyScalar(-1)), 0, 1);
    const sideExchange = Math.abs(normal.dot(lateralFlow));

    const pressureValue = clamp(
      incomingPressure * 0.92 +
        wake * 0.3 +
        sideExchange * 0.18 +
        (context.simulationIntensity / 100) * 0.18 -
        context.parameters.edgeRadius * 0.16 -
        normalizedY * 0.08,
      0,
      1,
    );

    const color = colorFromRamp(pressureValue, context.visualizationMode);
    colors.push(color.r, color.g, color.b);
  }

  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return geometry;
}
