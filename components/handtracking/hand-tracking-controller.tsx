"use client";

import { useEffect, useRef } from "react";
import { useHandTracking } from "@/hooks/use-hand-tracking";
import { clamp, cn } from "@/lib/utils";
import { useCityLabStore } from "@/stores/use-city-lab-store";

type HandTrackingControllerProps = {
  className?: string;
  videoClassName?: string;
};

export function HandTrackingController({
  className,
  videoClassName,
}: HandTrackingControllerProps) {
  const handTrackingEnabled = useCityLabStore((state) => state.handTrackingEnabled);
  const handTrackingStatus = useCityLabStore((state) => state.handTrackingStatus);
  const flowDirection = useCityLabStore((state) => state.flowDirection);
  const simulationIntensity = useCityLabStore((state) => state.simulationIntensity);
  const setHandTrackingState = useCityLabStore((state) => state.setHandTrackingState);
  const setHandTrackingResult = useCityLabStore((state) => state.setHandTrackingResult);
  const clearHandTracking = useCityLabStore((state) => state.clearHandTracking);
  const setFlowDirection = useCityLabStore((state) => state.setFlowDirection);
  const setSimulationIntensity = useCityLabStore((state) => state.setSimulationIntensity);
  const handPose = useCityLabStore((state) => state.handPose);
  const previousPoseRef = useRef<typeof handPose>(null);

  const { videoRef } = useHandTracking({
    enabled: handTrackingEnabled,
    onStatusChange: ({ status, message }) => {
      setHandTrackingState({ status, message });
    },
    onFrame: ({ landmarks, pose }) => {
      setHandTrackingResult({
        landmarks,
        pose,
      });
    },
  });

  useEffect(() => {
    if (!handTrackingEnabled) {
      previousPoseRef.current = null;
      clearHandTracking();
      setHandTrackingState({
        status: "idle",
        message:
          "Hand tracking is off. Mouse orbit and sliders remain the precise fallback.",
      });
    }
  }, [clearHandTracking, handTrackingEnabled, setHandTrackingState]);

  useEffect(() => {
    if (!handTrackingEnabled || handTrackingStatus !== "active" || !handPose) {
      previousPoseRef.current = null;
      return;
    }

    const previousPose = previousPoseRef.current;
    previousPoseRef.current = handPose;

    if (!previousPose) {
      return;
    }

    const deltaX = handPose.center.x - previousPose.center.x;
    const deltaY = handPose.center.y - previousPose.center.y;

    if (handPose.gesture === "pinch") {
      setSimulationIntensity(clamp(simulationIntensity - deltaY * 190, 5, 100));
      setFlowDirection(flowDirection + deltaX * 252);
    }
  }, [
    flowDirection,
    handPose,
    handTrackingEnabled,
    handTrackingStatus,
    setFlowDirection,
    setSimulationIntensity,
    simulationIntensity,
  ]);

  return (
    <div className={cn("hidden", className)}>
      <video
        ref={videoRef}
        className={cn("h-full w-full object-cover", videoClassName)}
        playsInline
        muted
      />
    </div>
  );
}
