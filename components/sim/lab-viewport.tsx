"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Line, OrbitControls, Stars } from "@react-three/drei";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  Color,
  DynamicDrawUsage,
  InstancedMesh,
  Object3D,
  PerspectiveCamera,
  Sphere,
  Vector3,
} from "three";
import { StructureMesh } from "@/components/structure/structure-mesh";
import { scenarioDefinitionsById } from "@/data/scenarios/scenario-definitions";
import { buildParametricStructure } from "@/lib/geometry/structure-builders";
import { clamp, cn, lerp } from "@/lib/utils";
import {
  HandLandmarkPoint,
  HandPoseFrame,
  HandTrackingStatus,
  ScenarioId,
  SimulationMetrics,
  StructureId,
  StructureParameters,
  VisualizationMode,
} from "@/types/citylab";

type LabViewportProps = {
  structureId: StructureId;
  scenarioId: ScenarioId;
  parameters: StructureParameters;
  visualizationMode: VisualizationMode;
  simulationIntensity: number;
  flowDirection: number;
  metrics: SimulationMetrics;
  handPose: HandPoseFrame | null;
  handLandmarks: HandLandmarkPoint[];
  handTrackingStatus: HandTrackingStatus;
  handTrackingEnabled: boolean;
  resetViewToken: number;
  className?: string;
};

export function LabViewport({ className, ...props }: LabViewportProps) {
  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <Canvas
        shadows
        dpr={[1, 1.7]}
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [16, 10, 16], fov: 32 }}
        className="h-full w-full"
      >
        <SceneContent {...props} />
      </Canvas>
    </div>
  );
}

function SceneContent({
  structureId,
  scenarioId,
  parameters,
  visualizationMode,
  simulationIntensity,
  flowDirection,
  handPose,
  resetViewToken,
}: LabViewportProps) {
  const scenario = scenarioDefinitionsById[scenarioId];
  const structure = useMemo(
    () => buildParametricStructure(structureId, parameters),
    [parameters, structureId],
  );

  const stageMetrics = useMemo(() => {
    const size = new Vector3();
    const center = new Vector3();
    const sphere = new Sphere();

    structure.bounds.getSize(size);
    structure.bounds.getCenter(center);
    structure.bounds.getBoundingSphere(sphere);

    return {
      focusHeight: center.y + size.y * 0.02,
      stageRadius: Math.max(sphere.radius, 4.5),
    };
  }, [structure]);

  return (
    <>
      <fog attach="fog" args={["#06111a", 26, 72]} />
      <ambientLight intensity={0.48} />
      <hemisphereLight
        intensity={0.6}
        color={new Color("#d9eeff")}
        groundColor={new Color("#091018")}
      />
      <directionalLight
        castShadow
        intensity={scenarioId === "extreme-storm" ? 1.95 : 1.7}
        color={scenarioId === "extreme-storm" ? "#dfe4ff" : "#d8ebff"}
        position={[18, 24, 12]}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight
        intensity={0.75}
        color={scenario.accent}
        position={[-14, 9, -10]}
      />
      <Stars radius={70} depth={18} count={1600} factor={2.6} saturation={0} fade />

      <group>
        <ScenarioBackdrop
          scenarioId={scenarioId}
          flowDirection={flowDirection}
        />

        <StructureMesh
          structure={structure}
          structureId={structureId}
          parameters={parameters}
          scenarioId={scenarioId}
          visualizationMode={visualizationMode}
          simulationIntensity={simulationIntensity}
          flowDirection={flowDirection}
          sunDirection={scenario.defaultSunDirection}
        />

        {scenario.supportsFlowLines && (
          <FlowLines
            scenarioId={scenarioId}
            parameters={parameters}
            flowDirection={flowDirection}
            intensity={simulationIntensity}
          />
        )}

        <FlowParticles
          parameters={parameters}
          flowDirection={flowDirection}
          intensity={simulationIntensity}
          medium={scenario.flowMedium}
        />
      </group>

      <ContactShadows
        position={[0, 0.02, 0]}
        scale={36}
        blur={2.4}
        opacity={0.5}
        far={24}
      />

      <CameraRig
        focusHeight={stageMetrics.focusHeight}
        stageRadius={stageMetrics.stageRadius}
        handPose={handPose}
        resetViewToken={resetViewToken}
      />
    </>
  );
}

function CameraRig({
  focusHeight,
  stageRadius,
  handPose,
  resetViewToken,
}: {
  focusHeight: number;
  stageRadius: number;
  handPose: HandPoseFrame | null;
  resetViewToken: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const baseAzimuthRef = useRef(-0.72);
  const basePolarRef = useRef(1.04);
  const targetRef = useRef(new Vector3(0, focusHeight, 0));
  const { camera } = useThree();

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) {
      return;
    }

    const perspectiveCamera = camera as PerspectiveCamera;
    const fovRadians = (perspectiveCamera.fov * Math.PI) / 180;
    const fitDistance = Math.max(
      (stageRadius * 1.28) / Math.sin(fovRadians / 2),
      stageRadius * 4.4,
    );

    targetRef.current.set(0, focusHeight, 0);
    controls.target.copy(targetRef.current);
    camera.position.set(
      fitDistance * 0.72,
      focusHeight + fitDistance * 0.18,
      fitDistance * 0.94,
    );
    controls.update();
    baseAzimuthRef.current = controls.getAzimuthalAngle();
    basePolarRef.current = controls.getPolarAngle();
  }, [camera, focusHeight, resetViewToken, stageRadius]);

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) {
      return;
    }

    targetRef.current.set(0, focusHeight, 0);
    controls.target.lerp(targetRef.current, 0.08);
    const activeNavigation = Boolean(handPose && handPose.gesture === "fist");

    if (activeNavigation) {
      const activePose = handPose as HandPoseFrame;
      const targetAzimuth = baseAzimuthRef.current + (activePose.center.x - 0.5) * 1.92;
      const targetPolar = clamp(
        basePolarRef.current + (activePose.center.y - 0.52) * 1.32,
        0.82,
        1.32,
      );
      controls.setAzimuthalAngle(
        lerp(controls.getAzimuthalAngle(), targetAzimuth, 0.08),
      );
      controls.setPolarAngle(lerp(controls.getPolarAngle(), targetPolar, 0.08));
    } else {
      baseAzimuthRef.current = lerp(
        baseAzimuthRef.current,
        controls.getAzimuthalAngle(),
        0.08,
      );
      basePolarRef.current = lerp(
        basePolarRef.current,
        controls.getPolarAngle(),
        0.08,
      );
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      enablePan={false}
      enableZoom={false}
      dampingFactor={0.08}
      minDistance={Math.max(stageRadius * 3.2, 12)}
      maxDistance={Math.max(stageRadius * 6.4, 28)}
      maxPolarAngle={Math.PI * 0.48}
      minPolarAngle={Math.PI * 0.18}
    />
  );
}

function FlowLines({
  scenarioId,
  parameters,
  flowDirection,
  intensity,
}: {
  scenarioId: ScenarioId;
  parameters: StructureParameters;
  flowDirection: number;
  intensity: number;
}) {
  const color =
    scenarioId === "extreme-storm" ? "#d8dcff" : "#8ed8ff";
  const palette =
    scenarioId === "extreme-storm"
      ? ["#56d1ff", "#5eff6d", "#ffe45e", "#ff7b45", "#7e4fff"]
      : ["#42a7ff", "#2ce4ff", "#60ff8a", "#ffd84f", "#ff5c43"];

  const lines = useMemo(() => {
    const lineCount = scenarioId === "extreme-storm" ? 24 : 20;
    return Array.from({ length: lineCount }, (_, index) => {
      const lane = index / Math.max(lineCount - 1, 1);
      const z = (lane - 0.5) * (parameters.depth * 4 + 14);
      const y = 1.2 + (index % 5) * Math.max(parameters.height * 0.06, 0.6);

      return Array.from({ length: 24 }, (_, pointIndex) => {
        const t = pointIndex / 23;
        const x = -22 + t * 44;
        const influence = Math.exp(-Math.abs(z) / (parameters.width + 4));
        const deflection =
          Math.sin(t * Math.PI) * influence * (parameters.width * 0.44 + intensity * 0.06);
        const vertical =
          Math.sin((t + lane) * Math.PI * 2) * 0.18 +
          Math.cos((t + lane) * Math.PI * 3) * (scenarioId === "extreme-storm" ? 0.14 : 0.08) +
          Math.abs(z) * 0.01;
        return new Vector3(x, y + vertical, z + deflection);
      });
    });
  }, [intensity, parameters.depth, parameters.height, parameters.width, scenarioId]);

  return (
    <group rotation={[0, (flowDirection * Math.PI) / 180, 0]}>
      {lines.map((points, index) => (
        <Line
          key={index}
          points={points}
          color={palette[index % palette.length] ?? color}
          lineWidth={scenarioId === "extreme-storm" ? 1.15 : 1}
          transparent
          opacity={scenarioId === "extreme-storm" ? 0.62 : 0.48}
        />
      ))}
    </group>
  );
}

function FlowParticles({
  parameters,
  flowDirection,
  intensity,
  medium,
}: {
  parameters: StructureParameters;
  flowDirection: number;
  intensity: number;
  medium: "air" | "water" | "solar" | "mixed" | "thermal";
}) {
  const meshRef = useRef<InstancedMesh | null>(null);
  const dummy = useMemo(() => new Object3D(), []);

  const field = useMemo(() => {
    const laneCount = medium === "mixed" ? 22 : 18;
    const particlesPerLane = medium === "mixed" ? 10 : 8;
    const fieldLength = 44;
    const obstacleHalfWidth = parameters.width * 0.55;
    const obstacleHalfDepth = parameters.depth * 0.6;
    const obstacleHeight = parameters.height * 0.9;

    const particles = Array.from({ length: laneCount * particlesPerLane }, (_, index) => {
      const laneIndex = Math.floor(index / particlesPerLane);
      const particleIndex = index % particlesPerLane;
      const lane = laneCount <= 1 ? 0.5 : laneIndex / (laneCount - 1);

      return {
        offset: particleIndex / particlesPerLane,
        lane,
        baseY: 1.1 + (laneIndex % 5) * Math.max(parameters.height * 0.08, 0.72),
        baseZ: (lane - 0.5) * (parameters.depth * 3.2 + 12),
        speed: 0.18 + (particleIndex % 4) * 0.018 + intensity / 1200,
        scale: medium === "mixed" ? 0.18 : 0.16,
      };
    });

    const color =
      medium === "mixed" ? "#d7dcff" : "#8ed8ff";

    return {
      particles,
      fieldLength,
      obstacleHalfWidth,
      obstacleHalfDepth,
      obstacleHeight,
      color,
      opacity: medium === "mixed" ? 0.92 : 0.86,
    };
  }, [intensity, medium, parameters.depth, parameters.height, parameters.width]);

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.instanceMatrix.setUsage(DynamicDrawUsage);
    }
  }, []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }

    const time = clock.getElapsedTime();

    field.particles.forEach((particle, index) => {
      const progress = (particle.offset + time * particle.speed) % 1;
      const x = -field.fieldLength / 2 + progress * field.fieldLength;
      const localX = x / Math.max(field.obstacleHalfWidth * 2.2, 1);
      const localZ = particle.baseZ / Math.max(field.obstacleHalfDepth * 1.6, 1);
      const localY = (particle.baseY - field.obstacleHeight * 0.48) / Math.max(field.obstacleHeight * 0.7, 1);

      const frontalInfluence = Math.exp(-(localZ * localZ + localY * localY));
      const obstacleInfluence = Math.exp(-(localX * localX * 3.2)) * frontalInfluence;
      const wakeInfluence = Math.exp(-Math.max(x, 0) / (field.obstacleHalfWidth * 3.4 + 4)) * frontalInfluence;

      const zDeflection =
        Math.sign(particle.baseZ || 1) *
        obstacleInfluence *
        (field.obstacleHalfWidth * 0.72 + intensity * 0.03);
      const yLift =
        obstacleInfluence * (field.obstacleHeight * 0.08 + intensity * 0.006) +
        wakeInfluence * Math.sin(time * 3.2 + particle.baseZ * 0.08) * 0.45;
      const xSlowdown = obstacleInfluence * (field.obstacleHalfWidth * 0.55);

      dummy.position.set(x - xSlowdown, particle.baseY + yLift, particle.baseZ + zDeflection);
      dummy.scale.set(particle.scale * 1.8, particle.scale * 0.7, particle.scale * 0.7);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group rotation={[0, (flowDirection * Math.PI) / 180, 0]}>
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, field.particles.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshBasicMaterial
          color={field.color}
          transparent
          opacity={field.opacity}
          depthWrite={false}
          depthTest
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

function ScenarioBackdrop({
  scenarioId,
  flowDirection,
}: {
  scenarioId: ScenarioId;
  flowDirection: number;
}) {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[72, 72]} />
        <meshStandardMaterial
          color={scenarioId === "extreme-storm" ? "#060c16" : "#061019"}
          roughness={0.95}
          metalness={0.04}
          transparent
          opacity={0.76}
        />
      </mesh>

      <gridHelper
        args={[72, 32, "#19354d", "#0d1c2b"]}
        position={[0, 0.02, 0]}
      />

      {scenarioId === "wind-tunnel" || scenarioId === "extreme-storm" ? (
        <mesh position={[0, 8.8, 0]}>
          <boxGeometry args={[36, 17.6, 18]} />
          <meshBasicMaterial
            color={scenarioId === "extreme-storm" ? "#b9c4ff" : "#73cfff"}
            wireframe
            transparent
            opacity={0.08}
          />
        </mesh>
      ) : null}

      {scenarioId === "extreme-storm" ? (
        <StormCurtain flowDirection={flowDirection} />
      ) : null}
    </>
  );
}

function StormCurtain({ flowDirection }: { flowDirection: number }) {
  const streaks = useMemo(() => {
    return Array.from({ length: 28 }, (_, index) => {
      const x = -18 + (index % 7) * 6;
      const z = -12 + Math.floor(index / 7) * 6;
      return [
        new Vector3(x, 16, z),
        new Vector3(x + 1.6, 7.5, z + 0.6),
      ];
    });
  }, []);

  return (
    <group rotation={[0, (flowDirection * Math.PI) / 180, 0]}>
      {streaks.map((points, index) => (
        <Line
          key={index}
          points={points}
          color="#b8c8ff"
          lineWidth={1}
          transparent
          opacity={0.16}
        />
      ))}
    </group>
  );
}
