import {
  Box3,
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  TetrahedronGeometry,
  Vector3,
} from "three";
import { structureDefinitionsById } from "@/data/structures/structure-definitions";
import { clamp } from "@/lib/utils";
import { StructureDefinition, StructureId, StructureParameters } from "@/types/citylab";

export type StructurePart = {
  key: string;
  geometry: BufferGeometry;
  opacity?: number;
};

export type ParametricStructure = {
  parts: StructurePart[];
  bounds: Box3;
};

export function buildParametricStructure(
  structureId: StructureId,
  parameters: StructureParameters,
) {
  const definition = structureDefinitionsById[structureId];

  switch (definition.builderId) {
    case "cylindrical":
      return finalizeStructure(createLathedForm(parameters, { topScale: 1, bottomScale: 1 }));
    case "elliptical-cylinder":
      return finalizeStructure(
        createLathedForm(parameters, { topScale: 1, bottomScale: 1, elliptical: true }),
      );
    case "conical":
      return finalizeStructure(
        createLathedForm(parameters, { topScale: 0.58, bottomScale: 1, elliptical: true }),
      );
    case "polyhedron":
      return finalizeStructure(createPolyhedron(parameters, definition));
    case "rounded-prism":
    default:
      return finalizeStructure(createRoundedPrism(parameters, definition));
  }
}

function finalizeStructure(parts: StructurePart[]) {
  const bounds = new Box3();

  parts.forEach((part) => {
    part.geometry.computeBoundingBox();
    if (part.geometry.boundingBox) {
      bounds.union(part.geometry.boundingBox);
    }
  });

  return {
    parts,
    bounds,
  } satisfies ParametricStructure;
}

function applyTowerDeformation(
  geometry: BufferGeometry,
  parameters: StructureParameters,
  intensityBoost = 1,
) {
  const positions = geometry.attributes.position;
  const vector = new Vector3();
  const height = Math.max(parameters.height, 1);

  for (let index = 0; index < positions.count; index += 1) {
    vector.fromBufferAttribute(positions, index);
    const normalizedY = clamp(vector.y / height, 0, 1);
    const twistAngle =
      parameters.twist * Math.PI * 0.95 * intensityBoost * (normalizedY - 0.5);
    const bendOffset =
      Math.sin(normalizedY * Math.PI) *
      parameters.curvature *
      parameters.width *
      0.34 *
      intensityBoost;
    const leanOffset = (normalizedY - 0.5) * parameters.lean * parameters.width * 0.95;
    const taper = 1 - parameters.curvature * 0.12 * normalizedY;
    const cosAngle = Math.cos(twistAngle);
    const sinAngle = Math.sin(twistAngle);
    const x = vector.x * taper;
    const z = vector.z * taper;

    vector.set(
      x * cosAngle - z * sinAngle + bendOffset + leanOffset,
      vector.y,
      x * sinAngle + z * cosAngle,
    );

    positions.setXYZ(index, vector.x, vector.y, vector.z);
  }

  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}

function createRoundedPrism(
  parameters: StructureParameters,
  definition: StructureDefinition,
) {
  const heightSegments = Math.max(4, parameters.segments);
  const geometry = new BoxGeometry(
    parameters.width,
    parameters.height,
    parameters.depth,
    1,
    heightSegments,
    1,
  );
  geometry.translate(0, parameters.height / 2, 0);
  applyTowerDeformation(geometry, parameters, definition.id === "twisted" ? 1.35 : 1);
  return [{ key: "shell", geometry }];
}

function createLathedForm(
  parameters: StructureParameters,
  options: {
    topScale: number;
    bottomScale: number;
    elliptical?: boolean;
  },
) {
  const radialSegments = Math.max(8, parameters.segments);
  const heightSegments = Math.max(5, parameters.segments);
  const geometry = new CylinderGeometry(
    options.topScale,
    options.bottomScale,
    parameters.height,
    radialSegments,
    heightSegments,
    false,
  );

  geometry.scale(
    parameters.width / 2,
    1,
    (options.elliptical ? parameters.depth : parameters.width) / 2,
  );

  const positions = geometry.attributes.position;
  const point = new Vector3();

  for (let index = 0; index < positions.count; index += 1) {
    point.fromBufferAttribute(positions, index);
    const normalizedY = clamp((point.y + parameters.height / 2) / parameters.height, 0, 1);
    const twistAngle = parameters.twist * Math.PI * 0.7 * (normalizedY - 0.5);
    const x = point.x;
    const z = point.z;

    point.set(
      x * Math.cos(twistAngle) - z * Math.sin(twistAngle) + parameters.lean * normalizedY,
      point.y + parameters.height / 2,
      x * Math.sin(twistAngle) + z * Math.cos(twistAngle),
    );
    positions.setXYZ(index, point.x, point.y, point.z);
  }

  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return [{ key: "shell", geometry }];
}

function createPolyhedron(
  parameters: StructureParameters,
  definition: StructureDefinition,
) {
  let geometry: BufferGeometry;

  if (definition.id === "geodesic") {
    geometry = new IcosahedronGeometry(1, 0);
  } else if (definition.id === "tetrahedron") {
    geometry = new TetrahedronGeometry(1, 0);
  } else {
    geometry = new ConeGeometry(1, parameters.height, 4, 1, false);
  }

  geometry.scale(parameters.width / 2, parameters.height / 2, parameters.depth / 2);

  if (definition.id !== "pyramid") {
    geometry.translate(0, parameters.height * 0.5, 0);
  } else {
    geometry.translate(0, parameters.height * 0.5, 0);
  }

  const positions = geometry.attributes.position;
  const point = new Vector3();
  const height = Math.max(parameters.height, 1);

  for (let index = 0; index < positions.count; index += 1) {
    point.fromBufferAttribute(positions, index);
    const normalizedY = clamp(point.y / height, 0, 1);
    const twistAngle = parameters.twist * Math.PI * 0.4 * normalizedY;
    const x = point.x;
    const z = point.z;

    point.set(
      x * Math.cos(twistAngle) - z * Math.sin(twistAngle) + parameters.lean * normalizedY,
      point.y,
      x * Math.sin(twistAngle) + z * Math.cos(twistAngle),
    );

    positions.setXYZ(index, point.x, point.y, point.z);
  }

  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return [{ key: "shell", geometry, opacity: 0.94 }];
}
